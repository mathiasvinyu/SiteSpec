/** The Studio can start, report and stop the live preview for a project. (The dev server is off here for speed.) */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { startStudioServer } from "../../src/studio/server.js";
import { initializeSiteSpec } from "../../src/cli/init-command.js";
import { ProcessOrchestrator } from "../../src/studio/process-orchestrator.js";

const PORT = 3981;
let tmp: string;
let dir: string;
let server: http.Server;
const call = async (method: string, url: string, body?: unknown) => {
  const res = await fetch(`http://127.0.0.1:${PORT}${url}`, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, json: await res.json() };
};

beforeAll(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sitespec-studio-prev-"));
  dir = path.join(tmp, "project");
  initializeSiteSpec({ name: "Preview Co", outDir: dir });
  server = startStudioServer({ port: PORT, workspaceDir: dir, outDir: path.join(tmp, "out"), previewOptions: { devServer: false, port: 4620 } });
  await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
});
afterAll(async () => {
  ProcessOrchestrator.getInstance().stopAllSync();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("live preview from the Studio", () => {
  it("is not running until asked", async () => {
    expect((await call("GET", "/api/studio/project/preview")).json.preview).toBeNull();
  });

  it("starts, serves its status page, and is reused if started again", async () => {
    const started = await call("POST", "/api/studio/project/preview", { action: "start" });
    expect(started.status).toBe(200);
    const url = started.json.preview.shellUrl as string;
    expect(url).toMatch(/^http:\/\/localhost:\d+$/);
    const status = await (await fetch(url + "/api/status")).json();
    await new Promise((r) => setTimeout(r, 300));
    expect(["building", "ready"]).toContain(status.state);

    const again = await call("POST", "/api/studio/project/preview", { action: "start" });
    expect(again.json.preview.shellUrl).toBe(url);
    expect((await call("GET", "/api/studio/project/preview")).json.preview.shellUrl).toBe(url);
  });

  it("stops on request, and the page goes away", async () => {
    const url = (await call("GET", "/api/studio/project/preview")).json.preview.shellUrl as string;
    expect((await call("POST", "/api/studio/project/preview", { action: "stop" })).json.stopped).toBe(true);
    await expect(fetch(url + "/api/status")).rejects.toThrow();
    expect((await call("POST", "/api/studio/project/preview", { action: "stop" })).json.stopped).toBe(false);
  });

  it("rejects an unknown action", async () => {
    expect((await call("POST", "/api/studio/project/preview", { action: "explode" })).status).toBe(400);
  });

  it("stops any running preview when the Studio itself stops", async () => {
    const started = await call("POST", "/api/studio/project/preview", { action: "start" });
    const url = started.json.preview.shellUrl as string;
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await new Promise((r) => setTimeout(r, 400));
    await expect(fetch(url + "/api/status")).rejects.toThrow();
    // restart for afterAll's close
    server = startStudioServer({ port: PORT, workspaceDir: dir, outDir: path.join(tmp, "out"), previewOptions: { devServer: false } });
    await new Promise<void>((resolve) => (server.listening ? resolve() : server.once("listening", () => resolve())));
  });
});
