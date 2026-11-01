import { describe, it, expect } from "vitest";
import { computeTreeLayout } from "../src/layout.js";
import { SvgTreeRenderer } from "../src/tree-renderer.js";
import { TreeNode } from "@sitespec/visualization-core";

describe("TreeRenderer", () => {
  const sampleTree: TreeNode = {
    id: "home",
    label: "Home",
    type: "root",
    path: "/",
    children: [
      {
        id: "about",
        label: "About",
        type: "page",
        path: "/about",
        children: []
      },
      {
        id: "services",
        label: "Services",
        type: "landing",
        path: "/services",
        children: [
          {
            id: "service-a",
            label: "Service A",
            type: "page",
            path: "/services/a",
            children: []
          }
        ]
      }
    ]
  };

  it("calculates hierarchical coordinates correctly", () => {
    const layout = computeTreeLayout(sampleTree);
    expect(layout.root).toBeDefined();
    expect(layout.root.x).toBeGreaterThan(0);
    expect(layout.root.children.length).toBe(2);
    expect(layout.width).toBeGreaterThan(300);
    expect(layout.height).toBeGreaterThan(150);
  });

  it("renders SVG markup with nodes and connector paths", () => {
    const renderer = new SvgTreeRenderer();
    const result = renderer.render(sampleTree);
    expect(result.svg).toContain("<svg");
    expect(result.svg).toContain("Home");
    expect(result.svg).toContain("Services");
    expect(result.svg).toContain("path d=");
    expect(result.nodes.length).toBe(4);
  });
});

