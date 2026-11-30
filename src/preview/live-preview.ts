import { spawn, type ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { generateAstroSite } from "@sitespec/astro-generator";
import { parseSiteSpec } from "../canonical/serializer.js";
import { resolveSpecFile } from "../canonical/spec-resolver.js";
import { evaluateGenerationGate } from "../cli/generation-gate.js";
import { renderPreviewShell } from "./preview-shell.js";

export interface LivePreviewOptions {
  /** The specification to preview. It is watched, and the preview rebuilds whenever it is saved. */
  specFile: string;
  /** Port for the preview shell. If it is busy, the next free port is used. Default 4400. */
  port?: number;
  /** Where the generated draft site lives. Default `<spec folder>/.sitespec/preview`. */
  previewDir?: string;
  /** Run the Astro dev server. Set false to only generate and serve status (used by fast tests). Default true. */
  devServer?: boolean;
  /** Install the generated site's dependencies when needed. Default true. */
  install?: boolean;
  /** Wait this long after the last save before rebuilding. Default 250 ms. */
  debounceMs?: number;
  /** Receives human-readable progress lines. */
  log?: (line: string) => void;
}

export interface PreviewProblem {
  code?: string;
  path?: string;
  message: string;
}

export interface PreviewStatus {
  state: "starting" | "installing" | "building" | "ready" | "error";
  siteName: string;
  specFile: string;
  shellUrl: string;
  /** Where the running Astro dev site is served, once it is up. */
  siteUrl?: string;
  routes: string[];
  pageCount: number;
  lastBuild?: {
    at: string;
    durationMs: number;
    filesChanged: number;
    filesRemoved: number;
    todoCount: number;
    warningCount: number;
  };
  /** Why the latest attempt failed. Empty when the latest attempt succeeded. */
  problems: PreviewProblem[];
  /** True when the site on screen is an earlier good build because the latest attempt failed. */
  showingLastGood: boolean;
  notices: string[];
}

const MANIFEST = ".sitespec-manifest.json";
const INSTALL_STAMP = ".sitespec-install-hash";

/** Splits a gate message such as "[VAL-REF-002] $.path: text" into its parts. */
export function parseProblem(raw: string): PreviewProblem {
  const m = /^\[([A-Z0-9-]+)\]\s+(\S+?):\s+([\s\S]*)$/.exec(raw);
  return m ? { code: m[1], path: m[2], message: m[3] } : { message: raw };
}

async function isFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once("error", () => resolve(false));
    probe.once("listening", () => probe.close(() => resolve(true)));
    probe.listen(port, "127.0.0.1");
  });
}

async function findFreePort(start: number, attempts = 40): Promise<number> {
  for (let p = start; p < start + attempts; p++) {
    if (await isFree(p)) return p;
  }
  throw new Error(`No free port found between ${start} and ${start + attempts - 1}`);
}

function waitForHttp(url: string, timeoutMs: number, child?: ChildProcess): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = (): void => {
      if (child && child.exitCode !== null) return reject(new Error("The Astro dev server exited before it was ready"));
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() > deadline) return reject(new Error(`Timed out waiting for ${url}`));
        setTimeout(attempt, 250);
      });
      req.setTimeout(5000, () => req.destroy());
    };
    attempt();
  });
}

function sha(text: string | Buffer): string {
  return crypto.createHash("sha256").update(text).digest("hex");
}

/**
 * Runs the generated site in Astro dev mode and keeps it in step with the specification.
 *
 * Saving the spec regenerates the draft site in place (the generator rewrites only files whose content changed and
 * deletes files for pages that no longer exist), and Astro's hot reload updates the browser. If the spec has
 * problems, the last good build stays on screen and the problems are shown beside it.
 */
export class LivePreview extends EventEmitter {
  private readonly specFile: string;
  private readonly previewDir: string;
  private readonly opts: Required<Pick<LivePreviewOptions, "devServer" | "install" | "debounceMs">>;
  private readonly requestedPort: number;
  private readonly log: (line: string) => void;

  private server?: http.Server;
  private watcher?: fs.FSWatcher;
  private debounce?: NodeJS.Timeout;
  private dev?: ChildProcess;
  private devStopping = false;
  private readonly clients = new Set<http.ServerResponse>();
  private building = false;
  private pending?: string;
  private hasGoodBuild = false;
  private stopped = false;

  private status: PreviewStatus;

  constructor(options: LivePreviewOptions) {
    super();
    let specPath = path.resolve(options.specFile);
    try {
      specPath = resolveSpecFile(specPath);
    } catch {
      // Keep specPath as-is; runBuild will catch it and report it cleanly
    }
    this.specFile = specPath;
    this.previewDir = path.resolve(options.previewDir ?? path.join(path.dirname(this.specFile), ".sitespec", "preview"));
    this.requestedPort = options.port ?? 4400;
    this.opts = { devServer: options.devServer ?? true, install: options.install ?? true, debounceMs: options.debounceMs ?? 250 };
    this.log = options.log ?? (() => undefined);
    this.status = {
      state: "starting",
      siteName: path.basename(path.dirname(this.specFile)),
      specFile: this.specFile,
      shellUrl: "",
      routes: [],
      pageCount: 0,
      problems: [],
      showingLastGood: false,
      notices: []
    };
  }

  getStatus(): PreviewStatus {
    return JSON.parse(JSON.stringify(this.status)) as PreviewStatus;
  }

  get directory(): string {
    return this.previewDir;
  }

  /** Starts the shell, begins watching the spec, and runs the first build. Resolves when that build has finished. */
  async start(): Promise<PreviewStatus> {
    fs.mkdirSync(this.previewDir, { recursive: true });

    const port = await findFreePort(this.requestedPort);
    this.server = http.createServer((req, res) => this.handle(req, res));
    await new Promise<void>((resolve) => this.server!.listen(port, "127.0.0.1", resolve));
    this.status.shellUrl = `http://localhost:${port}`;

    this.watch();
    await this.rebuild("start");
    return this.getStatus();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    if (this.debounce) clearTimeout(this.debounce);
    this.watcher?.close();
    await this.stopDevServer();
    for (const c of this.clients) c.end();
    this.clients.clear();
    await new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve()));
    this.server?.closeAllConnections?.();
  }

  /** Rebuilds now. Builds requested while one is running are coalesced into a single follow-up build. */
  async rebuild(reason: string): Promise<void> {
    if (this.stopped) return;
    if (this.building) {
      this.pending = reason;
      return;
    }
    this.building = true;
    try {
      await this.runBuild();
    } finally {
      this.building = false;
    }
    if (this.pending && !this.stopped) {
      const next = this.pending;
      this.pending = undefined;
      await this.rebuild(next);
    }
  }

  // ---------------------------------------------------------------- build

  private setStatus(patch: Partial<PreviewStatus>): void {
    this.status = { ...this.status, ...patch };
    const payload = `data: ${JSON.stringify(this.status)}\n\n`;
    for (const c of this.clients) c.write(payload);
    this.emit("status", this.getStatus());
  }

  private fail(problems: PreviewProblem[]): void {
    this.setStatus({ state: "error", problems, showingLastGood: this.hasGoodBuild });
    this.log(`✗ ${problems.length} problem${problems.length === 1 ? "" : "s"} in the spec${this.hasGoodBuild ? " (showing the last good build)" : ""}`);
    for (const p of problems.slice(0, 5)) this.log(`    ${[p.code, p.path, p.message].filter(Boolean).join(" ")}`);
  }

  private async runBuild(): Promise<void> {
    const started = Date.now();
    this.setStatus({ state: "building" });

    let raw: string;
    try {
      const specPath = resolveSpecFile(this.specFile);
      raw = fs.readFileSync(specPath, "utf8");
    } catch (err) {
      return this.fail([{ message: `Cannot read ${this.specFile}: ${(err as Error).message}` }]);
    }

    // A preview is a draft build: it must be a valid spec, but need not be approved or free of placeholders.
    const gate = evaluateGenerationGate(raw, { draft: true });
    if (!gate.ok) return this.fail(gate.blockers.map(parseProblem));

    const spec = parseSiteSpec(raw) as any;
    const result = await generateAstroSite(spec, { outDir: this.previewDir, mode: "sync" });
    if (!result.success) {
      const errors = result.diagnostics.filter((d) => d.level === "error");
      return this.fail((errors.length ? errors : result.diagnostics).map((d) => ({ code: d.code, path: d.path, message: d.message })));
    }

    const changed = result.filesWritten.filter((f) => f !== MANIFEST);
    const configChanged = changed.includes("astro.config.mjs");

    if (this.opts.devServer) {
      try {
        const reinstalled = await this.ensureDependencies();
        if (!this.dev || this.dev.exitCode !== null || configChanged || reinstalled) await this.startDevServer();
      } catch (err) {
        return this.fail([{ message: (err as Error).message }]);
      }
    }

    this.hasGoodBuild = true;
    const routes = [...result.routesGenerated].sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
    this.setStatus({
      state: "ready",
      siteName: String(spec.site?.name ?? this.status.siteName),
      routes,
      pageCount: routes.length,
      problems: [],
      showingLastGood: false,
      notices: gate.notices,
      lastBuild: {
        at: new Date().toISOString(),
        durationMs: Date.now() - started,
        filesChanged: changed.length,
        filesRemoved: result.filesRemoved.length,
        todoCount: gate.todoPaths.length,
        warningCount: gate.warningCount
      }
    });
    this.log(
      `✓ Rebuilt in ${Date.now() - started}ms · ${changed.length} file${changed.length === 1 ? "" : "s"} changed` +
        (result.filesRemoved.length ? ` · ${result.filesRemoved.length} removed` : "") +
        (gate.todoPaths.length ? ` · ${gate.todoPaths.length} TODO placeholder${gate.todoPaths.length === 1 ? "" : "s"} still showing` : "")
    );
  }

  // ---------------------------------------------------------------- dependencies and dev server

  /** Installs the generated site's dependencies when they are missing or package.json changed. True if it installed. */
  private async ensureDependencies(): Promise<boolean> {
    if (!this.opts.install) return false;
    const pkgPath = path.join(this.previewDir, "package.json");
    const stampPath = path.join(this.previewDir, INSTALL_STAMP);
    const wanted = sha(fs.readFileSync(pkgPath));
    const have = fs.existsSync(stampPath) ? fs.readFileSync(stampPath, "utf8").trim() : "";
    const installed = fs.existsSync(path.join(this.previewDir, "node_modules", "astro", "package.json"));
    if (installed && have === wanted) return false;

    this.setStatus({ state: "installing" });
    this.log("Installing the preview's dependencies (first run only)...");
    await new Promise<void>((resolve, reject) => {
      const win = process.platform === "win32";
      const child = spawn(win ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], {
        cwd: this.previewDir,
        shell: win,
        stdio: ["ignore", "pipe", "pipe"]
      });
      let tail = "";
      const keep = (d: Buffer): void => {
        tail = (tail + d.toString()).slice(-1500);
      };
      child.stdout?.on("data", keep);
      child.stderr?.on("data", keep);
      child.on("error", (e) => reject(new Error(`Could not run npm: ${e.message}`)));
      child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`npm install failed (exit ${code}). ${tail.trim()}`))));
    });
    fs.writeFileSync(stampPath, wanted);
    return true;
  }

  private async startDevServer(): Promise<void> {
    await this.stopDevServer();
    const entry = path.join(this.previewDir, "node_modules", "astro", "astro.js");
    if (!fs.existsSync(entry)) throw new Error("Astro is not installed in the preview folder");

    const port = await findFreePort(4321);
    this.devStopping = false;
    const child = spawn(process.execPath, [entry, "dev", "--port", String(port), "--host", "127.0.0.1"], {
      cwd: this.previewDir,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1", FORCE_COLOR: "0", NO_COLOR: "1" },
      stdio: ["ignore", "pipe", "pipe"]
    });
    this.dev = child;

    let tail = "";
    const keep = (d: Buffer): void => {
      tail = (tail + d.toString()).slice(-1500);
    };
    child.stdout?.on("data", keep);
    child.stderr?.on("data", keep);
    child.on("exit", (code) => {
      if (this.devStopping || this.stopped || this.dev !== child) return;
      this.setStatus({ state: "error", siteUrl: undefined, problems: [{ message: `The Astro dev server stopped (exit ${code}). ${tail.trim()}` }] });
      this.log(`✗ The Astro dev server stopped (exit ${code})`);
    });

    try {
      await waitForHttp(`http://127.0.0.1:${port}/`, 120_000, child);
    } catch (err) {
      throw new Error(`${(err as Error).message}. ${tail.trim()}`);
    }
    this.setStatus({ siteUrl: `http://127.0.0.1:${port}` });
  }

  private async stopDevServer(): Promise<void> {
    const child = this.dev;
    if (!child || child.exitCode !== null) {
      this.dev = undefined;
      return;
    }
    this.devStopping = true;
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        resolve();
      }, 4000);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      if (process.platform === "win32" && child.pid) {
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
      } else {
        child.kill("SIGTERM");
      }
    });
    this.dev = undefined;
    this.setStatus({ siteUrl: undefined });
  }

  // ---------------------------------------------------------------- watching and serving

  private watch(): void {
    const dir = path.dirname(this.specFile);
    const base = path.basename(this.specFile);
    this.watcher = fs.watch(dir, (_event, filename) => {
      if (filename && filename.toString() !== base) return;
      if (this.debounce) clearTimeout(this.debounce);
      this.debounce = setTimeout(() => void this.rebuild("spec saved"), this.opts.debounceMs);
    });
  }

  private handle(req: http.IncomingMessage, res: http.ServerResponse): void {
    const url = (req.url ?? "/").split("?")[0];
    if (req.method === "GET" && url === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end(renderPreviewShell());
    } else if (req.method === "GET" && url === "/api/status") {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify(this.status));
    } else if (req.method === "GET" && url === "/api/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
      res.write(`data: ${JSON.stringify(this.status)}\n\n`);
      this.clients.add(res);
      req.on("close", () => this.clients.delete(res));
    } else if (req.method === "POST" && url === "/api/rebuild") {
      void this.rebuild("manual");
      res.writeHead(202, { "content-type": "application/json" });
      res.end("{}");
    } else {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("Not found");
    }
  }
}
