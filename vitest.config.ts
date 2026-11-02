import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@sitespec/diff-engine": path.resolve(__dirname, "packages/diff-engine/src/index.ts"),
      "@sitespec/change-analysis": path.resolve(__dirname, "packages/change-analysis/src/index.ts"),
      "@sitespec/impact-analysis": path.resolve(__dirname, "packages/impact-analysis/src/index.ts"),
      "@sitespec/version-history": path.resolve(__dirname, "packages/version-history/src/index.ts"),
      "@sitespec/blueprint-diff": path.resolve(__dirname, "packages/blueprint-diff/src/index.ts"),
      "@sitespec/visualization-core": path.resolve(__dirname, "packages/visualization-core/src/index.ts"),
      "@sitespec/tree-renderer": path.resolve(__dirname, "packages/tree-renderer/src/index.ts"),
      "@sitespec/graph-renderer": path.resolve(__dirname, "packages/graph-renderer/src/index.ts"),
      "@sitespec/sitespec-explorer": path.resolve(__dirname, "packages/sitespec-explorer/src/index.ts"),
      "@sitespec/blueprint-visualizer": path.resolve(__dirname, "packages/blueprint-visualizer/src/index.ts"),
      "@sitespec/refinement-prompts": path.resolve(__dirname, "packages/refinement-prompts/src/index.ts"),
      "@sitespec/change-rationale": path.resolve(__dirname, "packages/change-rationale/src/index.ts"),
      "@sitespec/change-planner": path.resolve(__dirname, "packages/change-planner/src/index.ts"),
      "@sitespec/refinement-assistant": path.resolve(__dirname, "packages/refinement-assistant/src/index.ts"),
      "@sitespec/governance-model": path.resolve(__dirname, "packages/governance-model/src/index.ts"),
      "@sitespec/review-comments": path.resolve(__dirname, "packages/review-comments/src/index.ts"),
      "@sitespec/approval-engine": path.resolve(__dirname, "packages/approval-engine/src/index.ts"),
      "@sitespec/audit-trail": path.resolve(__dirname, "packages/audit-trail/src/index.ts"),
      "@sitespec/review-workflow": path.resolve(__dirname, "packages/review-workflow/src/index.ts"),
      "@sitespec/timeline-engine": path.resolve(__dirname, "packages/timeline-engine/src/index.ts"),
      "@sitespec/timeline-visualizer": path.resolve(__dirname, "packages/timeline-visualizer/src/index.ts")
    }
  },
  test: {
    include: ["tests/**/*.test.ts", "packages/*/tests/**/*.test.ts"],
    testTimeout: 5000,
    hookTimeout: 5000,
    environment: "node"
  }
});
