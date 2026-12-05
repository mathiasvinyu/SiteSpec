import { defineConfig } from "vitest/config";
import fs from "node:fs";
import path from "node:path";

// Build the dev-time alias map by scanning every live package under packages/*
// (mirrors tsconfig.dev.json's path aliases and tsup.config.ts's esbuild alias
// map, so all three stay in sync automatically as packages are added, removed,
// or archived -- no more hand-maintained, driftable alias list).
function internalPackageAliases(): Record<string, string> {
  const alias: Record<string, string> = {
    "@sitespec/core": path.resolve(__dirname, "src/index.ts")
  };
  for (const dir of fs.readdirSync(path.resolve(__dirname, "packages"))) {
    const manifest = path.resolve(__dirname, "packages", dir, "package.json");
    if (!fs.existsSync(manifest)) continue;
    const name = JSON.parse(fs.readFileSync(manifest, "utf8")).name as string;
    const entry = path.resolve(__dirname, "packages", dir, "src", "index.ts");
    if (name && fs.existsSync(entry)) alias[name] = entry;
  }
  return alias;
}

export default defineConfig({
  resolve: {
    alias: internalPackageAliases()
  },
  test: {
    include: ["tests/**/*.test.ts", "packages/*/tests/**/*.test.ts"],
    testTimeout: 5000,
    hookTimeout: 5000,
    environment: "node"
  }
});
