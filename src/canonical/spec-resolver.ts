import fs from "node:fs";
import path from "node:path";

/**
 * Resolves a specification file path from a path that may point either directly to a
 * spec file or to a directory containing a spec file.
 *
 * If the path is a directory, it looks for:
 * 1. Standard file names: `sitespec.yaml`, `sitespec.yml`, `sitespec.json`
 * 2. Any file matching `*.sitespec.yaml`, `*.sitespec.yml`, `*.sitespec.json`, or containing `sitespec` with `.yaml`/`.yml`/`.json`
 *
 * If a matching file is found, its resolved path is returned.
 * If the path is a directory without a spec file, it throws an error explaining what is missing
 * rather than allowing downstream `fs.readFileSync` to fail with `EISDIR`.
 */
export function resolveSpecFile(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    return resolved;
  }
  let stat: fs.Stats;
  try {
    stat = fs.statSync(resolved);
  } catch {
    return resolved;
  }
  if (stat.isDirectory()) {
    const candidates = [
      "sitespec.yaml",
      "sitespec.yml",
      "sitespec.json"
    ];
    for (const name of candidates) {
      const candidatePath = path.join(resolved, name);
      if (fs.existsSync(candidatePath)) {
        return candidatePath;
      }
    }
    try {
      const files = fs.readdirSync(resolved);
      const match = files.find(
        (f) =>
          f.endsWith(".sitespec.yaml") ||
          f.endsWith(".sitespec.yml") ||
          f.endsWith(".sitespec.json") ||
          (f.includes("sitespec") && (f.endsWith(".yaml") || f.endsWith(".yml") || f.endsWith(".json")))
      );
      if (match) {
        return path.join(resolved, match);
      }
    } catch {
      // Ignore readdir error
    }
    throw new Error(
      `Directory "${targetPath}" does not contain a specification file (e.g. sitespec.yaml, sitespec.yml, or sitespec.json).`
    );
  }
  return resolved;
}
