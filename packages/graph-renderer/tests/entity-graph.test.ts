import { describe, it, expect } from "vitest";
import { computeEntityLayout, detectCycles } from "../src/entity-layout.js";
import { SvgGraphRenderer } from "../src/graph-renderer.js";
import { GraphNode, GraphEdge } from "@sitespec/visualization-core";

describe("GraphRenderer and Entity Layout", () => {
  const nodes: GraphNode[] = [
    { id: "A", label: "Entity A", category: "entity", attributes: [{ name: "id", type: "uuid" }] },
    { id: "B", label: "Entity B", category: "entity", attributes: [{ name: "name", type: "string" }] },
    { id: "C", label: "Entity C", category: "entity", attributes: [{ name: "title", type: "string" }] }
  ];

  const edges: GraphEdge[] = [
    { id: "e1", source: "A", target: "B", kind: "relationship", directed: false, cardinality: "1:N" },
    { id: "e2", source: "B", target: "C", kind: "relationship", directed: false, cardinality: "N:M" }
  ];

  it("computes orthogonal entity layout without cycles", () => {
    const layout = computeEntityLayout(nodes, edges);
    expect(layout.nodes.length).toBe(3);
    expect(layout.edges.length).toBe(2);
    expect(layout.hasCycle).toBe(false);
  });

  it("detects cyclic relations", () => {
    const cyclicEdges: GraphEdge[] = [
      ...edges,
      { id: "e3", source: "C", target: "A", kind: "relationship", directed: true }
    ];
    expect(detectCycles(nodes, cyclicEdges)).toBe(true);
  });

  it("renders SVG with entity nodes and orthogonal connections", () => {
    const renderer = new SvgGraphRenderer();
    const result = renderer.render(nodes, edges);
    expect(result.svg).toContain("<svg");
    expect(result.svg).toContain("Entity A");
    expect(result.svg).toContain("Entity B");
    expect(result.svg).toContain("uuid");
  });
});

