import { describe, it, expect } from "vitest";
import { computeTreeLayout } from "@sitespec/tree-renderer";
import { computeEntityLayout } from "@sitespec/graph-renderer";
import { TreeNode, GraphNode, GraphEdge } from "@sitespec/visualization-core";

describe("Large Enterprise Blueprint Stress Test", () => {
  it("renders a 500-page tree under 1500ms", () => {
    const root: TreeNode = {
      id: "root",
      label: "Enterprise Root",
      type: "root",
      path: "/",
      children: []
    };

    // Build 500 pages in hierarchy
    let pageCount = 0;
    for (let i = 0; i < 25; i++) {
      const sectionNode: TreeNode = {
        id: `sec-${i}`,
        label: `Department ${i}`,
        type: "landing",
        path: `/dept-${i}`,
        children: []
      };
      for (let j = 0; j < 19; j++) {
        pageCount++;
        sectionNode.children.push({
          id: `page-${i}-${j}`,
          label: `Resource ${pageCount}`,
          type: "page",
          path: `/dept-${i}/res-${j}`,
          children: []
        });
      }
      root.children.push(sectionNode);
    }

    const start = performance.now();
    const layout = computeTreeLayout(root);
    const duration = performance.now() - start;

    expect(layout.root.children.length).toBe(25);
    expect(duration).toBeLessThan(1500);
  });

  it("computes 100-entity relational layout under 1000ms", () => {
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    for (let i = 0; i < 100; i++) {
      nodes.push({
        id: `ent_${i}`,
        label: `Entity ${i}`,
        category: "entity",
        attributes: [
          { name: "id", type: "uuid" },
          { name: "status", type: "string" }
        ]
      });

      if (i > 0) {
        edges.push({
          id: `edge_${i - 1}_${i}`,
          source: `ent_${i - 1}`,
          target: `ent_${i}`,
          kind: "relationship",
          directed: false
        });
      }
    }

    const start = performance.now();
    const layout = computeEntityLayout(nodes, edges);
    const duration = performance.now() - start;

    expect(layout.nodes.length).toBe(100);
    expect(layout.edges.length).toBe(99);
    expect(duration).toBeLessThan(1000);
  });
});

