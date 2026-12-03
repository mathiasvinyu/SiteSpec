/**
 * The Studio edits files on disk, so a hostile web page or another machine on the network must not be able to
 * drive it. These tests make the actual attacks.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { startStudioServer } from "../../src/studio/server.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";

const PORT = 3951;
let tmp: string;
let dir: string;
let server: http.Server;

const specText = (): string => fs.readFileSync(path.join(dir, "sitespec.yaml"), "utf8");

/** Sends a request with exact headers, including a Host header (which fetch will not let you set). */
const raw = (method: string, urlPath: string, headers: Record<string, string>, body?: string): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> =>
  new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port: PORT, path: urlPath, method, headers }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: data }));
    });
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });

const tokens = JSON.stringify({ workspaceDir: undefined, tokens: { actionPrimary: "#1e3a8a" } });

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-sec-"));
  dir = path.join(tmp, "project");
  initializeSiteSpec({ name: "Secure Co", outDir: dir });
  server = startStudioServer({ port: PORT, workspaceDir: dir, outDir: path.join(tmp, "out") });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("Studio server exposure", () => {
  it("listens on the loopback interface only, so other machines cannot reach it", () => {
    const address = server.address() as { address: string };
    expect(address.address).toBe("127.0.0.1");
  });

  it("refuses a change requested by a page on another origin, and does not touch the spec", async () => {
    const before = specText();
    const res = await raw("POST", "/api/studio/tokens", { host: `127.0.0.1:${PORT}`, origin: "https://evil.example", "content-type": "text/plain" }, tokens);
    expect(res.status).toBe(403);
    expect(JSON.parse(res.body).code).toBe("BAD_ORIGIN");
    expect(specText()).toBe(before);
  });

  it("refuses a request whose Host is not loopback (DNS rebinding)", async () => {
    const before = specText();
    const res = await raw("POST", "/api/studio/tokens", { host: "rebind.evil.example", "content-type": "application/json" }, tokens);
    expect(res.status).toBe(421);
    expect(specText()).toBe(before);
    expect((await raw("GET", "/api/orchestrator/status", { host: "rebind.evil.example" })).status).toBe(421);
  });

  it("sends no CORS headers, so another site cannot read responses either", async () => {
    const res = await raw("GET", "/api/orchestrator/status", { host: `127.0.0.1:${PORT}`, origin: "https://evil.example" });
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("still serves the Studio's own page, and requests with no Origin (tools like curl)", async () => {
    const own = await raw("POST", "/api/studio/tokens", { host: `127.0.0.1:${PORT}`, origin: `http://127.0.0.1:${PORT}`, "content-type": "application/json" }, JSON.stringify({ workspaceDir: dir, tokens: { actionPrimary: "#1e3a8a" } }));
    expect(own.status).toBe(200);
    const none = await raw("POST", "/api/studio/tokens", { host: `127.0.0.1:${PORT}`, "content-type": "application/json" }, JSON.stringify({ workspaceDir: dir, tokens: { actionPrimary: "#065f46" } }));
    expect(none.status).toBe(200);
    expect((await raw("GET", "/", { host: `localhost:${PORT}` })).status).toBe(200);
  });

  it("lets an origin through only when it was explicitly allowed", async () => {
    const other = startStudioServer({ port: PORT + 1, workspaceDir: dir, outDir: path.join(tmp, "out2"), allowedOrigins: ["https://trusted.example"] });
    await new Promise<void>((resolve) => (other.listening ? resolve() : other.once("listening", () => resolve())));
    try {
      const post = (origin: string): Promise<number> =>
        new Promise((resolve, reject) => {
          const req = http.request({ host: "127.0.0.1", port: PORT + 1, path: "/api/studio/tokens", method: "POST", headers: { host: `127.0.0.1:${PORT + 1}`, origin, "content-type": "application/json" } }, (res) => {
            res.resume();
            res.on("end", () => resolve(res.statusCode ?? 0));
          });
          req.on("error", reject);
          req.end(JSON.stringify({ workspaceDir: dir, tokens: {} }));
        });
      expect(await post("https://trusted.example")).not.toBe(403);
      expect(await post("https://evil.example")).toBe(403);
    } finally {
      await new Promise<void>((resolve) => other.close(() => resolve()));
    }
  });
});
