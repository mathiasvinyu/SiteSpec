import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "tsup";

// create-sitespec is a real, separately published product (its own `npx
// create-sitespec` entry point), so it needs to work with nothing but its own
// published package on disk -- no sibling workspace packages, no dev-time
// path aliases. Its two internal dependencies (@sitespec/core and
// @sitespec/astro-generator, which itself depends on
// @sitespec/adapter-framework) have never had their own package builds
// either, so -- mirroring the root package's tsup.config.ts -- we alias every
// internal package straight at its own src/index.ts and let esbuild inline
// what's actually used.
function internalPackageAliases(): Record<string, string> {
  const repoRoot = path.resolve(__dirname, "../..");
  const alias: Record<string, string> = {
    "@sitespec/core": path.resolve(repoRoot, "src/index.ts")
  };
  for (const dir of fs.readdirSync(path.resolve(repoRoot, "packages"))) {
    const manifest = path.resolve(repoRoot, "packages", dir, "package.json");
    if (!fs.existsSync(manifest)) continue;
    const name = JSON.parse(fs.readFileSync(manifest, "utf8")).name as string;
    const entry = path.resolve(repoRoot, "packages", dir, "src", "index.ts");
    if (name && fs.existsSync(entry)) alias[name] = entry;
  }
  return alias;
}

export default defineConfig({
  entry: { index: "src/index.ts", cli: "src/cli.ts" },
  format: ["esm"],
  // Splitting is tsup's default for multi-entry ESM builds: index.ts and
  // cli.ts would share one chunk. That shared chunk broke esbuild's CJS
  // interop shim for the (CJS) "yaml" package -- its internal, guarded
  // `require("process")` fallback was left in as a literal dynamic require
  // instead of being resolved, crashing at runtime with "Dynamic require of
  // 'process' is not supported". Each entry gets its own self-contained
  // bundle instead.
  splitting: false,
  dts: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  target: "node20",
  platform: "node",
  noExternal: [/^@sitespec\//],
  // Inlining @sitespec/core and @sitespec/astro-generator from source (via
  // the alias below) pulls in their own npm dependencies too. tsup's default
  // externalization only looks at THIS package's own package.json
  // dependencies, which didn't historically list these (they were only ever
  // transitive, via workspace packages this build now bundles directly) --
  // so list them explicitly rather than relying on that heuristic.
  external: ["yaml", "zod", "zod-to-json-schema", "prompts"],
  esbuildOptions(options) {
    options.alias = { ...options.alias, ...internalPackageAliases() };
  }
});
