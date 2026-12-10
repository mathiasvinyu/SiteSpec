import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Resolves a Studio static asset (HTML/CSS/JS) from the current module directory
 * (works in both `src/studio/` during dev/tests and `dist/cli/` in the bundled CLI),
 * falling back to `<cwd>/src/studio/` if needed.
 */
export function resolveStudioAssetPath(filename: string): string {
  const local = path.join(__dirname, filename);
  if (fs.existsSync(local)) return local;
  return path.resolve(process.cwd(), "src/studio", filename);
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeStateClass(value: unknown): string {
  const cleaned = String(value ?? "stopped").toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return cleaned || "stopped";
}

export function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Renders the Studio HTML shell from `studio-shell.html`, safely interpolating
 * initial workspace status and project list without inlining CSS or client JS in server.ts.
 */
export function renderStudioShellHtml(initialStatus: any, initialProjects: any[] = []): string {
  const template = fs.readFileSync(resolveStudioAssetPath("studio-shell.html"), "utf8");
  const prjName = escapeHtml(initialStatus?.projectName ?? "");
  const webState = safeStateClass(initialStatus?.web?.state);
  const cmsState = safeStateClass(initialStatus?.cms?.state);
  const statusJson = safeJsonForScript(initialStatus ?? {});
  const projectsJson = safeJsonForScript(initialProjects ?? []);

  return template
    .replace("{{PROJECT_NAME}}", () => prjName)
    .replace("{{WEB_STATE}}", () => webState)
    .replace("{{CMS_STATE}}", () => cmsState)
    .replace("{{INITIAL_STATUS_JSON}}", () => statusJson)
    .replace("{{INITIAL_PROJECTS_JSON}}", () => projectsJson);
}
