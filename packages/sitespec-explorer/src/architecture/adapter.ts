import { TreeNode } from "@sitespec/visualization-core";

export function adaptArchitectureToTree(architectureDoc: Record<string, unknown>): TreeNode {
  const pages = (architectureDoc.pages as Array<Record<string, unknown>>) || [];

  const root: TreeNode = {
    id: "root-home",
    label: "Home",
    type: "root",
    path: "/",
    badges: [{ label: "Root", variant: "primary" }],
    children: []
  };

  const pathMap = new Map<string, TreeNode>();
  pathMap.set("/", root);

  // Sort by path depth
  const sorted = [...pages].sort((a, b) => String(a.path || "").length - String(b.path || "").length);

  for (const p of sorted) {
    const rawPath = String(p.path || "");
    if (rawPath === "/" || !rawPath) {
      if (p.title) root.label = String(p.title);
      root.metadata = p;
      continue;
    }

    const segments = rawPath.split("/").filter(Boolean);
    const label = String(p.title || segments[segments.length - 1] || "Page");
    const isLanding = Boolean(p.isLandingPage || p.isLanding || segments.length === 1);

    const node: TreeNode = {
      id: `page-${rawPath.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
      label,
      path: rawPath,
      type: isLanding ? "landing" : "page",
      badges: isLanding ? [{ label: "Landing", variant: "info" }] : undefined,
      metadata: p,
      children: []
    };

    pathMap.set(rawPath, node);

    // Find parent
    const parentSegments = segments.slice(0, -1);
    const parentPath = parentSegments.length === 0 ? "/" : `/${parentSegments.join("/")}`;
    const parentNode = pathMap.get(parentPath) || root;
    parentNode.children.push(node);
  }

  return root;
}

