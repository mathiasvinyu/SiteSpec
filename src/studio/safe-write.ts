import fs from "node:fs";
import path from "node:path";
import { computeContentHash } from "../canonical/hash.js";
import { parseSiteSpec } from "../canonical/serializer.js";

/**
 * Guards the one place the Studio replaces a whole specification: the wizard's build.
 *
 * The wizard may rebuild its own previous output freely (people iterate on its answers). It must not replace a
 * spec that has been changed since, because that spec may hold hand-written research. After each wizard write the
 * hash of what was written is recorded in a sidecar; if the spec on disk no longer matches it, someone has edited it.
 */
const SIDECAR = path.join(".sitespec", "studio-wizard.json");

export type WizardTarget = "new" | "untouched" | "modified";

const hashOf = (raw: string): string | undefined => {
  try {
    return computeContentHash(parseSiteSpec(raw) as unknown as Record<string, unknown>);
  } catch {
    return undefined;
  }
};

export function inspectWizardTarget(outDir: string): { state: WizardTarget; specPath: string } {
  const specPath = path.join(outDir, "sitespec.yaml");
  if (!fs.existsSync(specPath)) return { state: "new", specPath };

  const current = hashOf(fs.readFileSync(specPath, "utf8"));
  let recorded: string | undefined;
  try {
    recorded = (JSON.parse(fs.readFileSync(path.join(outDir, SIDECAR), "utf8")) as { specHash?: string }).specHash;
  } catch {
    recorded = undefined;
  }
  return { state: current !== undefined && current === recorded ? "untouched" : "modified", specPath };
}

export function recordWizardWrite(outDir: string, writtenYaml: string): void {
  const specHash = hashOf(writtenYaml);
  if (!specHash) return;
  fs.mkdirSync(path.join(outDir, ".sitespec"), { recursive: true });
  fs.writeFileSync(path.join(outDir, SIDECAR), JSON.stringify({ specHash, writtenAt: new Date().toISOString() }, null, 2));
}

/** Copies the spec next to itself before it is replaced, and returns the backup's path. */
export function backUpSpec(specPath: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = `${specPath}.bak-${stamp}`;
  fs.copyFileSync(specPath, backup);
  return backup;
}
