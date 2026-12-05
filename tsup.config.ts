import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "tsup";

// Every internal @sitespec/* package has never had its own build step -- the
// whole monorepo has only ever run via tsconfig.dev.json's dev-time path
// aliases (tsx). To produce a real, standalone-runnable CLI + library without
// standing up 30+ individual package builds, we alias every internal package
// name straight at its own src/index.ts at bundle time, so esbuild inlines
// everything the CLI actually uses into one output file.
function internalPackageAliases(): Record<string, string> {
  const alias: Record<string, string> = { "@sitespec/core": path.resolve("src/index.ts") };
  for (const dir of fs.readdirSync("packages")) {
    const manifest = path.join("packages", dir, "package.json");
    if (!fs.existsSync(manifest)) continue;
    const name = JSON.parse(fs.readFileSync(manifest, "utf8")).name as string;
    const entry = path.resolve("packages", dir, "src", "index.ts");
    if (name && fs.existsSync(entry)) alias[name] = entry;
  }
  return alias;
}

export default defineConfig([
  {
    name: "core-library",
    entry: { index: "src/index.ts" },
    format: ["esm"],
    dts: true,
    sourcemap: true,
    clean: true,
    outDir: "dist",
    target: "node20",
    platform: "node"
  },
  {
    name: "cli",
    entry: { "cli/sitespec": "src/cli/sitespec.ts" },
    format: ["esm"],
    dts: false,
    sourcemap: true,
    clean: false,
    outDir: "dist",
    target: "node20",
    platform: "node",
    noExternal: [/^@sitespec\//],
    // src/cli/sitespec.ts already starts with its own #!/usr/bin/env node; adding another here would duplicate it.
    esbuildOptions(options) {
      options.alias = { ...options.alias, ...internalPackageAliases() };
    }
  }
]);
