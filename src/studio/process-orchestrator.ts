import { ChildProcess, spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import fs from "node:fs";
import YAML from "yaml";
import { generateAstroSite } from "@sitespec/astro-generator";
import { PayloadCMSAdapter } from "@sitespec/payload-adapter";
import { parseSiteSpec } from "../canonical/serializer.js";
import { ProcessStatus, ProcessTarget, OrchestratorStatusResponse } from "./types.js";

interface ProcessSlot {
  target: ProcessTarget;
  port: number;
  url: string;
  child?: ChildProcess;
  startupTimer?: ReturnType<typeof setTimeout>;
  startupProbeTimer?: ReturnType<typeof setInterval>;
  state: ProcessStatus['state'];
  startedAt?: Date;
  error?: string;
  logs: string[];
}

export class ProcessOrchestrator {
  private static instance?: ProcessOrchestrator;
  private workspaceDir: string;
  private projectName: string = "workspace";
  private slots: Map<ProcessTarget, ProcessSlot> = new Map();
  private cleanupRegistered: boolean = false;

  constructor(workspaceDir: string) {
    this.workspaceDir = path.resolve(workspaceDir);
    this.detectProjectName();
    this.initSlots();
    this.registerExitCleanup();
  }

  public static getInstance(workspaceDir?: string): ProcessOrchestrator {
    if (!ProcessOrchestrator.instance || (workspaceDir && ProcessOrchestrator.instance.workspaceDir !== path.resolve(workspaceDir))) {
      ProcessOrchestrator.instance = new ProcessOrchestrator(workspaceDir || process.cwd());
    }
    return ProcessOrchestrator.instance;
  }

  public setWorkspaceDir(dir: string): void {
    const resolved = path.resolve(dir);
    if (this.workspaceDir !== resolved) {
      this.stopAll();
      this.workspaceDir = resolved;
      this.detectProjectName();
      this.initSlots();
    }
  }

  public getWorkspaceDir(): string {
    return this.workspaceDir;
  }

  private detectProjectName(): void {
    try {
      const specPath = path.join(this.workspaceDir, "sitespec.yaml");
      if (fs.existsSync(specPath)) {
        const raw = fs.readFileSync(specPath, "utf8");
        const doc = YAML.parse(raw);
        if (doc?.site?.name) {
          this.projectName = doc.site.name;
          return;
        }
        if (doc?.business?.brandName) {
          this.projectName = doc.business.brandName;
          return;
        }
      }
      const pkgPath = path.join(this.workspaceDir, "package.json");
      if (fs.existsSync(pkgPath)) {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        if (pkg.name) {
          this.projectName = pkg.name;
          return;
        }
      }
      this.projectName = path.basename(this.workspaceDir);
    } catch {
      this.projectName = path.basename(this.workspaceDir);
    }
  }

  private initSlots(): void {
    this.slots.set("web", {
      target: "web",
      port: 4321,
      url: "http://localhost:4321",
      state: "stopped",
      logs: []
    });

    this.slots.set("cms", {
      target: "cms",
      port: 3000,
      url: "http://localhost:3000/admin",
      state: "stopped",
      logs: []
    });
  }

  private registerExitCleanup(): void {
    if (this.cleanupRegistered) return;
    this.cleanupRegistered = true;

    const cleanup = () => {
      this.stopAllSync();
    };

    process.once("exit", cleanup);
    process.once("SIGINT", () => {
      cleanup();
      process.exit(0);
    });
    process.once("SIGTERM", () => {
      cleanup();
      process.exit(0);
    });
  }

  public async start(target: "all" | ProcessTarget = "all"): Promise<void> {
    if (target === "all") {
      await Promise.all([this.startSlot("web"), this.startSlot("cms")]);
    } else {
      await this.startSlot(target);
    }
  }

  public async stop(target: "all" | ProcessTarget = "all"): Promise<void> {
    if (target === "all") {
      await Promise.all([this.stopSlot("web"), this.stopSlot("cms")]);
    } else {
      await this.stopSlot(target);
    }
  }

  public stopAll(): void {
    this.stopSlotSync("web");
    this.stopSlotSync("cms");
  }

  public stopAllSync(): void {
    this.stopSlotSync("web");
    this.stopSlotSync("cms");
  }

  public getStatus(): OrchestratorStatusResponse {
    return {
      workspaceDir: this.workspaceDir,
      projectName: this.projectName,
      web: this.formatSlotStatus("web"),
      cms: this.formatSlotStatus("cms")
    };
  }

  private formatSlotStatus(target: ProcessTarget): ProcessStatus {
    const slot = this.slots.get(target)!;
    const uptime = slot.startedAt && slot.state === "running"
      ? Math.floor((Date.now() - slot.startedAt.getTime()) / 1000)
      : undefined;

    return {
      target,
      state: slot.state,
      available: this.hasTargetApp(target),
      pid: slot.child?.pid,
      port: slot.port,
      url: slot.url,
      uptimeSeconds: uptime,
      startedAt: slot.startedAt?.toISOString(),
      error: slot.error,
      recentLogs: [...slot.logs]
    };
  }

  private hasTargetApp(target: ProcessTarget): boolean {
    if (fs.existsSync(path.join(this.workspaceDir, "apps", target))) return true;
    if (target === "web") {
      const siteDir = path.join(this.workspaceDir, "site");
      if (fs.existsSync(path.join(siteDir, "astro.config.mjs")) || fs.existsSync(path.join(siteDir, "package.json"))) {
        return true;
      }
      if (fs.existsSync(path.join(this.workspaceDir, "astro.config.mjs")) || fs.existsSync(path.join(this.workspaceDir, "package.json"))) {
        return true;
      }
      if (fs.existsSync(path.join(this.workspaceDir, "sitespec.yaml"))) {
        return true;
      }
    }
    if (target === "cms") {
      const cmsDir = path.join(this.workspaceDir, "cms");
      if (fs.existsSync(path.join(cmsDir, "package.json"))) {
        return true;
      }
      if (fs.existsSync(path.join(this.workspaceDir, "sitespec.yaml")) && this.hasTargetApp("web")) {
        return true;
      }
    }
    return false;
  }

  private async ensureWebScaffolded(slot: ProcessSlot, siteDir: string): Promise<boolean> {
    const specPath = path.join(this.workspaceDir, "sitespec.yaml");
    if (!fs.existsSync(specPath)) return false;
    try {
      this.pushLog(slot, `[orchestrator] Scaffolding Astro site in ${siteDir}...`);
      const rawYaml = fs.readFileSync(specPath, "utf8");
      const spec = parseSiteSpec(rawYaml) as any;
      await generateAstroSite(spec, { outDir: siteDir, mode: "sync" });
      return fs.existsSync(path.join(siteDir, "package.json")) || fs.existsSync(path.join(siteDir, "astro.config.mjs"));
    } catch (err: any) {
      slot.state = "error";
      slot.error = `Failed to scaffold Web site: ${err.message}`;
      this.pushLog(slot, `[error] ${slot.error}`);
      return false;
    }
  }

  private async ensureCmsScaffolded(slot: ProcessSlot, cmsDir: string): Promise<boolean> {
    const specPath = path.join(this.workspaceDir, "sitespec.yaml");
    if (!fs.existsSync(specPath)) return false;
    try {
      this.pushLog(slot, `[orchestrator] Scaffolding Payload CMS in ${cmsDir}...`);
      const rawYaml = fs.readFileSync(specPath, "utf8");
      const spec = parseSiteSpec(rawYaml) as any;
      const adapter = new PayloadCMSAdapter();
      await adapter.generate(spec, { outDir: cmsDir });
      const envPath = path.join(cmsDir, ".env");
      if (!fs.existsSync(envPath)) {
        const cmsEnv = [
          "# Database Connection (SQLite zero-config local dev)",
          "DATABASE_URI=file:./payload.db",
          "",
          "# Payload Secret",
          `PAYLOAD_SECRET=sitespec-dev-secret-${Date.now()}`,
          "",
          "# Frontend Origin for CORS approval",
          "FRONTEND_URL=http://localhost:4321",
          ""
        ].join("\n");
        fs.writeFileSync(envPath, cmsEnv, "utf8");
      }
      return fs.existsSync(path.join(cmsDir, "package.json"));
    } catch (err: any) {
      slot.state = "error";
      slot.error = `Failed to scaffold CMS: ${err.message}`;
      this.pushLog(slot, `[error] ${slot.error}`);
      return false;
    }
  }

  private needsDependencyInstall(appDir: string): boolean {
    if (fs.existsSync(path.join(appDir, "node_modules")) || fs.existsSync(path.join(this.workspaceDir, "node_modules"))) {
      return false;
    }
    const pkgPath = path.join(appDir, "package.json");
    if (!fs.existsSync(pkgPath)) return false;
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const hasDeps = Boolean(pkg.dependencies && Object.keys(pkg.dependencies).length > 0);
      const hasDevDeps = Boolean(pkg.devDependencies && Object.keys(pkg.devDependencies).length > 0);
      return hasDeps || hasDevDeps;
    } catch {
      return false;
    }
  }

  private async isPortAvailable(port: number): Promise<boolean> {
    return !(await this.isPortListening(port));
  }

  private isPortListeningOnHost(port: number, host: string): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = net.createConnection({ port, host });
      const finish = (listening: boolean) => {
        socket.destroy();
        resolve(listening);
      };
      socket.once("connect", () => finish(true));
      socket.once("error", () => finish(false));
      socket.setTimeout(500, () => finish(false));
    });
  }

  private async isPortListening(port: number): Promise<boolean> {
    const [v4, v6] = await Promise.all([
      this.isPortListeningOnHost(port, "127.0.0.1"),
      this.isPortListeningOnHost(port, "::1")
    ]);
    return v4 || v6;
  }

  private clearStartupTimers(slot: ProcessSlot): void {
    clearTimeout(slot.startupTimer);
    clearInterval(slot.startupProbeTimer);
    slot.startupTimer = undefined;
    slot.startupProbeTimer = undefined;
  }

  private async startSlot(target: ProcessTarget): Promise<void> {
    const slot = this.slots.get(target);
    if (!slot) return;
    if (slot.state === "running" || slot.state === "starting") return;

    // Determine target execution directory and command
    // Case 1: Monorepo with ./apps/<target>
    // Case 2: Studio-generated site in ./site (for target === 'web')
    // Case 3: Standalone site root (for target === 'web' when package.json / astro.config exists in workspace root)
    let cwd = this.workspaceDir;
    let appDir = this.workspaceDir;
    let spawnCmd = "pnpm";
    let spawnArgs: string[] = [];

    const appsTargetDir = path.join(this.workspaceDir, "apps", target);
    const siteDir = path.join(this.workspaceDir, "site");
    const cmsDir = path.join(this.workspaceDir, "cms");
    const hasAppsTarget = fs.existsSync(appsTargetDir);
    let hasSiteDir = target === "web" && (fs.existsSync(path.join(siteDir, "astro.config.mjs")) || fs.existsSync(path.join(siteDir, "package.json")));
    const hasRootWeb = target === "web" && (fs.existsSync(path.join(this.workspaceDir, "astro.config.mjs")) || fs.existsSync(path.join(this.workspaceDir, "package.json")));
    let hasCmsDir = target === "cms" && fs.existsSync(path.join(cmsDir, "package.json"));

    if (target === "web" && !hasAppsTarget && !hasSiteDir && !hasRootWeb && fs.existsSync(path.join(this.workspaceDir, "sitespec.yaml"))) {
      hasSiteDir = await this.ensureWebScaffolded(slot, siteDir);
      if (!hasSiteDir) return;
    }

    if (target === "cms" && !hasAppsTarget && !hasCmsDir && fs.existsSync(path.join(this.workspaceDir, "sitespec.yaml")) && this.hasTargetApp("web")) {
      hasCmsDir = await this.ensureCmsScaffolded(slot, cmsDir);
      if (!hasCmsDir) return;
    }

    if (hasAppsTarget) {
      cwd = this.workspaceDir;
      appDir = appsTargetDir;
      spawnCmd = "pnpm";
      spawnArgs = ["--filter", `./apps/${target}`, "dev", "--port", String(slot.port)];
    } else if (hasSiteDir) {
      cwd = siteDir;
      appDir = siteDir;
      spawnCmd = "pnpm";
      spawnArgs = ["dev", "--port", String(slot.port)];
    } else if (hasCmsDir) {
      cwd = cmsDir;
      appDir = cmsDir;
      spawnCmd = "pnpm";
      spawnArgs = ["dev", "--port", String(slot.port)];
    } else if (hasRootWeb) {
      cwd = this.workspaceDir;
      appDir = this.workspaceDir;
      spawnCmd = "pnpm";
      spawnArgs = ["dev", "--port", String(slot.port)];
    } else {
      // If target is CMS and no apps/cms or cms/ exists, mark as stopped
      if (target === "cms") {
        slot.state = "stopped";
        this.pushLog(slot, `[orchestrator] CMS app not present in standalone project (skipped).`);
        return;
      }
      slot.state = "error";
      slot.error = `Web application directory not found: ${appsTargetDir} (also checked ${siteDir})`;
      this.pushLog(slot, `[error] ${slot.error}`);
      return;
    }

    slot.state = "starting";
    slot.error = undefined;
    this.pushLog(slot, `[orchestrator] Starting ${target} dev server in ${cwd}...`);
    const initialPort = slot.port;
    const initialPortAvailable = await this.isPortAvailable(initialPort);

    // Build augmented PATH including repo-root node_modules/.bin so standalone projects can execute astro/next
    const repoBin = path.resolve(process.cwd(), "node_modules/.bin");
    const localBin = path.join(cwd, "node_modules/.bin");
    const augmentedPath = `${localBin}:${repoBin}:${process.env.PATH || ""}`;

    const launchDevServer = () => {
      if (slot.state !== "starting") return;
      try {
        const child = spawn(spawnCmd, spawnArgs, {
          cwd,
          env: {
            ...process.env,
            PATH: augmentedPath,
            ASTRO_TELEMETRY_DISABLED: "1",
            NEXT_TELEMETRY_DISABLED: "1",
            PORT: String(slot.port)
          },
          detached: true,
          stdio: ["ignore", "pipe", "pipe"]
        });

        slot.child = child;
        slot.startedAt = new Date();

        const handleOutput = (text: string, stderr = false) => {
          this.pushLog(slot, stderr ? `[stderr] ${text}` : text);
          // Detect dynamic port assignment if default was busy (e.g. Next.js selecting 3001)
          const addressMatch = text.match(/http:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):(\d+)/i);
          const occupiedPortMatch = text.match(/port\s+(\d+)\s+is in use[^\n]*?(?:trying|using)\s+(?:port\s+)?(\d+)/i);
          const matchedPort = addressMatch
            ? Number.parseInt(addressMatch[1], 10)
            : occupiedPortMatch
              ? Number.parseInt(occupiedPortMatch[2], 10)
              : 0;
          if (matchedPort && matchedPort !== slot.port) {
            slot.port = matchedPort;
            slot.url = target === "cms" ? `http://localhost:${matchedPort}/admin` : `http://localhost:${matchedPort}`;
          }
        };

        child.stdout?.on("data", (chunk: Buffer) => handleOutput(chunk.toString("utf8")));

        child.stderr?.on("data", (chunk: Buffer) => {
          handleOutput(chunk.toString("utf8"), true);
        });

        child.on("error", (err) => {
          this.clearStartupTimers(slot);
          slot.state = "error";
          slot.error = err.message;
          this.pushLog(slot, `[error] Process failed: ${err.message}`);
        });

        child.on("close", (code, signal) => {
          this.pushLog(slot, `[orchestrator] Process exited with code ${code} (signal: ${signal})`);
          this.clearStartupTimers(slot);
          if (slot.state === "starting" || (slot.state === "running" && code !== 0)) {
            slot.state = "error";
            slot.error = `${target} server exited before becoming ready (code ${code ?? signal ?? "unknown"}).`;
            this.pushLog(slot, `[error] ${slot.error}`);
          } else if (slot.state !== "error") {
            slot.state = "stopped";
          }
          slot.child = undefined;
          slot.startedAt = undefined;
        });

        const startupTimeoutMs = target === "cms" ? 60_000 : 45_000;
        slot.startupTimer = setTimeout(() => {
          if (slot.state === "starting") {
            this.clearStartupTimers(slot);
            slot.state = "error";
            slot.error = `${target} server did not become ready on port ${slot.port} within ${startupTimeoutMs / 1000} seconds.`;
            this.pushLog(slot, `[error] ${slot.error}`);
            try {
              if (child.pid) process.kill(-child.pid, "SIGTERM");
              else child.kill("SIGTERM");
            } catch {
              child.kill("SIGTERM");
            }
          }
        }, startupTimeoutMs);
        slot.startupProbeTimer = setInterval(async () => {
          if (slot.state !== "starting") {
            this.clearStartupTimers(slot);
            return;
          }
          if (slot.port === initialPort && !initialPortAvailable) return;
          if (await this.isPortListening(slot.port) && slot.state === "starting") {
            slot.state = "running";
            this.clearStartupTimers(slot);
          }
        }, 250);

      } catch (err: any) {
        this.clearStartupTimers(slot);
        slot.state = "error";
        slot.error = err.message;
        this.pushLog(slot, `[error] Spawn failed: ${err.message}`);
      }
    };

    if (this.needsDependencyInstall(appDir)) {
      this.pushLog(slot, `[orchestrator] Installing dependencies in ${cwd}...`);
      try {
        const installer = spawn("pnpm", ["install"], {
          cwd,
          env: { ...process.env, PATH: augmentedPath },
          detached: true,
          stdio: ["ignore", "pipe", "pipe"]
        });
        slot.child = installer;
        installer.stdout?.on("data", (chunk: Buffer) => this.pushLog(slot, chunk.toString("utf8")));
        installer.stderr?.on("data", (chunk: Buffer) => this.pushLog(slot, `[stderr] ${chunk.toString("utf8")}`));
        installer.on("error", (err) => {
          slot.state = "error";
          slot.error = `Dependency install failed: ${err.message}`;
          this.pushLog(slot, `[error] ${slot.error}`);
          slot.child = undefined;
        });
        installer.on("close", (code) => {
          slot.child = undefined;
          if (slot.state !== "starting") return;
          if (code !== 0) {
            slot.state = "error";
            slot.error = `Dependency install failed with code ${code ?? "unknown"}.`;
            this.pushLog(slot, `[error] ${slot.error}`);
            return;
          }
          this.pushLog(slot, `[orchestrator] Dependencies installed. Launching ${target} dev server...`);
          launchDevServer();
        });
      } catch (err: any) {
        slot.state = "error";
        slot.error = `Dependency install failed: ${err.message}`;
        this.pushLog(slot, `[error] ${slot.error}`);
      }
      return;
    }

    launchDevServer();
  }

  private async stopSlot(target: ProcessTarget): Promise<void> {
    const slot = this.slots.get(target);
    if (!slot || !slot.child || slot.state === "stopped") return;
    this.clearStartupTimers(slot);

    slot.state = "stopping";
    this.pushLog(slot, `[orchestrator] Stopping ${target} server (PID ${slot.child.pid})...`);

    const pid = slot.child.pid;
    if (pid) {
      try {
        // Kill process group
        process.kill(-pid, "SIGTERM");
      } catch {
        try {
          slot.child.kill("SIGTERM");
        } catch {
          // Ignore
        }
      }

      // Hard kill fallback after 1.5s
      setTimeout(() => {
        try {
          if (slot.child && !slot.child.killed) {
            process.kill(-pid, "SIGKILL");
          }
        } catch {
          // Ignore
        }
      }, 1500);
    }

    slot.state = "stopped";
    slot.child = undefined;
    slot.startedAt = undefined;
  }

  private stopSlotSync(target: ProcessTarget): void {
    const slot = this.slots.get(target);
    if (!slot || !slot.child || slot.state === "stopped") return;
    this.clearStartupTimers(slot);

    const pid = slot.child.pid;
    if (pid) {
      try {
        process.kill(-pid, "SIGKILL");
      } catch {
        try {
          slot.child.kill("SIGKILL");
        } catch {
          // Ignore
        }
      }
    }
    slot.state = "stopped";
    slot.child = undefined;
    slot.startedAt = undefined;
  }

  private pushLog(slot: ProcessSlot, line: string): void {
    const lines = line.split(/\r?\n/).filter(l => l.trim().length > 0);
    for (const l of lines) {
      slot.logs.push(l);
      if (slot.logs.length > 100) {
        slot.logs.shift();
      }
    }
  }
}
