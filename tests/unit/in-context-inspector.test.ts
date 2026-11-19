import { describe, it, expect, beforeEach, afterEach } from "vitest";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { startStudioServer } from "../../src/studio/server.js";

describe("In-Context Visual Inspector & Node Mutation API", () => {
  const testWorkspace = path.resolve(process.cwd(), "tmp/test-inspector-workspace");
  let server: http.Server;

  beforeEach(() => {
    fs.mkdirSync(testWorkspace, { recursive: true });
    fs.writeFileSync(
      path.join(testWorkspace, "sitespec.yaml"),
      `
site:
  id: site-in-context
  name: Visual Inspector Test
pages:
  home:
    slug: /
    sections:
      - id: hero-alpha
        type: Hero
        variant: default
        content:
          headline: "Original Headline"
          subheadline: "Original subheadline text."
      - id: split-beta
        type: SplitContent
        variant: side-by-side
        content:
          title: "Split Feature"
`,
      "utf8"
    );
  });

  afterEach(() => {
    if (server) {
      server.close();
    }
    if (fs.existsSync(testWorkspace)) {
      fs.rmSync(testWorkspace, { recursive: true, force: true });
    }
  });

  it("serves preview-bridge.js script", async () => {
    server = startStudioServer({ port: 8981, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8981/sitespec-preview-bridge.js");
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("sitespec:canvas:select");
    expect(text).toContain("sitespec-hover-box");
  });

  it("fetches node properties via POST /api/studio/spec-node/get", async () => {
    server = startStudioServer({ port: 8981, workspaceDir: testWorkspace });

    const res = await fetch("http://127.0.0.1:8981/api/studio/spec-node/get", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        pointer: {
          path: ["pages", "home", "sections", 0],
          id: "hero-alpha",
          type: "Hero",
          pageSlug: "home"
        }
      })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.node.title).toContain("Hero (hero-alpha)");
    expect(data.node.fields.some((f: any) => f.key === "content.headline")).toBe(true);
  });

  it("updates node property via POST /api/studio/spec-node/update and verifies file mutation", async () => {
    server = startStudioServer({ port: 8981, workspaceDir: testWorkspace });

    const updateRes = await fetch("http://127.0.0.1:8981/api/studio/spec-node/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        path: ["pages", "home", "sections", 0, "content", "headline"],
        value: "Mutated Visual Headline"
      })
    });

    expect(updateRes.status).toBe(200);
    const updateData = await updateRes.json();
    expect(updateData.success).toBe(true);

    const specContent = fs.readFileSync(path.join(testWorkspace, "sitespec.yaml"), "utf8");
    expect(specContent).toContain("Mutated Visual Headline");
  });

  it("reorders sections via POST /api/studio/spec-node/reorder", async () => {
    server = startStudioServer({ port: 8981, workspaceDir: testWorkspace });

    const reorderRes = await fetch("http://127.0.0.1:8981/api/studio/spec-node/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspaceDir: testWorkspace,
        pageSlug: "home",
        fromIndex: 0,
        toIndex: 1
      })
    });

    expect(reorderRes.status).toBe(200);
    const reorderData = await reorderRes.json();
    expect(reorderData.success).toBe(true);
    expect(reorderData.newOrder).toEqual(["split-beta", "hero-alpha"]);
  });
});
