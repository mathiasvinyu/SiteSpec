import { defineConfig } from "vitest/config";
import * as path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@sitespec/core": path.resolve(__dirname, "./src/index.ts"),
      "@sitespec/deployment-adapter": path.resolve(__dirname, "./packages/deployment-adapter/src/index.ts"),
      "@sitespec/build-pipeline": path.resolve(__dirname, "./packages/build-pipeline/src/index.ts"),
      "@sitespec/cloudflare-adapter": path.resolve(__dirname, "./packages/cloudflare-adapter/src/index.ts"),
      "@sitespec/wordpress-adapter": path.resolve(__dirname, "./packages/wordpress-adapter/src/index.ts"),
      "@sitespec/acf-adapter": path.resolve(__dirname, "./packages/acf-adapter/src/index.ts"),
      "@sitespec/wpgraphql-adapter": path.resolve(__dirname, "./packages/wpgraphql-adapter/src/index.ts"),
      "@sitespec/astro-generator": path.resolve(__dirname, "./packages/astro-generator/src/index.ts")
    }
  },
  test: {
    include: ["tests/**/*.test.ts", "packages/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 15000,
    hookTimeout: 15000,
    environment: "node"
  }
});

