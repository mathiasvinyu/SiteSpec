import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export class ConfigPathError extends Error {
  constructor(
    message: string,
    public readonly code = "INVALID_SITES_DIR"
  ) {
    super(message);
    this.name = "ConfigPathError";
  }
}

export interface StudioUserConfig {
  sitesDir?: string;
  recentProjects?: string[];
}

export const DEFAULT_SITES_FOLDER_NAME = "SiteSpec Sites";

/** Default LocalWP-style parent directory where new SiteSpec projects are stored: ~/SiteSpec Sites */
export function defaultSitesDir(homeDir: string = os.homedir()): string {
  return path.join(homeDir, DEFAULT_SITES_FOLDER_NAME);
}

/**
 * Expands a leading `~` or `~/...` against `homeDir` and validates that the result is
 * a usable absolute directory path (never empty, relative, or filesystem root).
 */
export function expandHomePath(raw: string, homeDir: string = os.homedir()): string {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    throw new ConfigPathError("Enter a destination folder path (for example ~/SiteSpec Sites).");
  }
  if (trimmed.includes("\0")) {
    throw new ConfigPathError("Folder path contains invalid characters.");
  }

  let expanded = trimmed;
  if (trimmed === "~") {
    expanded = homeDir;
  } else if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
    expanded = path.join(homeDir, trimmed.slice(2));
  }

  if (!path.isAbsolute(expanded)) {
    throw new ConfigPathError("Enter an absolute folder path or start with ~/ (for example ~/SiteSpec Sites).");
  }

  const resolved = path.resolve(expanded);
  const root = path.parse(resolved).root;
  if (resolved === root) {
    throw new ConfigPathError("Choose a subfolder rather than the filesystem root.");
  }
  return resolved;
}

/** Shortens the home directory prefix to `~` for clean display in Studio UI. */
export function formatDisplayPath(absPath: string, homeDir: string = os.homedir()): string {
  const resolved = path.resolve(absPath);
  const home = path.resolve(homeDir);
  if (resolved === home) return "~";
  if (resolved.startsWith(home + path.sep)) {
    return `~${path.sep}${resolved.slice(home.length + 1)}`;
  }
  return resolved;
}

const MAX_RECENT_PROJECTS = 50;

/**
 * Persists user-level SiteSpec Studio preferences (default Sites Root and custom-location recent projects)
 * in `~/.sitespec/config.json` (or an explicit configPath / `SITESPEC_CONFIG_FILE` for tests).
 */
export class StudioConfigStore {
  readonly configPath: string;
  private readonly homeDir: string;

  constructor(options: { configPath?: string; homeDir?: string } = {}) {
    this.homeDir = options.homeDir ?? os.homedir();
    const envPath = process.env.SITESPEC_CONFIG_FILE?.trim();
    this.configPath = path.resolve(
      options.configPath || envPath || path.join(this.homeDir, ".sitespec", "config.json")
    );
  }

  read(): StudioUserConfig {
    try {
      if (!fs.existsSync(this.configPath)) return {};
      const parsed = JSON.parse(fs.readFileSync(this.configPath, "utf8"));
      if (!parsed || typeof parsed !== "object") return {};
      const out: StudioUserConfig = {};
      if (typeof parsed.sitesDir === "string" && parsed.sitesDir.trim()) {
        try {
          out.sitesDir = expandHomePath(parsed.sitesDir, this.homeDir);
        } catch {
          // ignore malformed saved path
        }
      }
      if (Array.isArray(parsed.recentProjects)) {
        const cleaned = (parsed.recentProjects as unknown[])
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .map((p) => path.resolve(p));
        out.recentProjects = [...new Set<string>(cleaned)].slice(0, MAX_RECENT_PROJECTS);
      }
      return out;
    } catch {
      return {};
    }
  }

  private write(next: StudioUserConfig): void {
    fs.mkdirSync(path.dirname(this.configPath), { recursive: true });
    fs.writeFileSync(this.configPath, JSON.stringify(next, null, 2) + "\n", "utf8");
  }

  getSitesDir(): string {
    return this.read().sitesDir || defaultSitesDir(this.homeDir);
  }

  setSitesDir(rawPath: string): string {
    const resolved = expandHomePath(rawPath, this.homeDir);
    const current = this.read();
    this.write({ ...current, sitesDir: resolved });
    return resolved;
  }

  resetSitesDir(): string {
    const current = this.read();
    delete current.sitesDir;
    this.write(current);
    return defaultSitesDir(this.homeDir);
  }

  getRecentProjects(): string[] {
    return this.read().recentProjects ?? [];
  }

  addRecentProject(projectDir: string): void {
    const resolved = path.resolve(projectDir);
    const current = this.read();
    const list = [resolved, ...(current.recentProjects ?? []).filter((d) => d !== resolved)].slice(0, MAX_RECENT_PROJECTS);
    this.write({ ...current, recentProjects: list });
  }

  removeRecentProject(projectDir: string): void {
    const resolved = path.resolve(projectDir);
    const current = this.read();
    const existing = current.recentProjects ?? [];
    const filtered = existing.filter((d) => d !== resolved);
    if (filtered.length === existing.length) return;
    this.write({ ...current, recentProjects: filtered });
  }
}
