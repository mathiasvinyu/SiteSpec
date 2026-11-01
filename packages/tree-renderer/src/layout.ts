import { TreeNode } from "@sitespec/visualization-core";

export interface LayoutNode {
  id: string;
  label: string;
  path: string;
  type: TreeNode["type"];
  badges: TreeNode["badges"];
  x: number;
  y: number;
  width: number;
  height: number;
  children: LayoutNode[];
}

export interface TreeLayoutOptions {
  nodeWidth?: number;
  nodeHeight?: number;
  horizontalSpacing?: number;
  verticalSpacing?: number;
}

export function computeTreeLayout(
  root: TreeNode,
  options: TreeLayoutOptions = {}
): { root: LayoutNode; width: number; height: number } {
  const nodeWidth = options.nodeWidth ?? 220;
  const nodeHeight = options.nodeHeight ?? 60;
  const hSpacing = options.horizontalSpacing ?? 40;
  const vSpacing = options.verticalSpacing ?? 80;

  let currentX = 40;

  function layoutSubtree(node: TreeNode, depth: number): LayoutNode {
    const layoutChildren: LayoutNode[] = [];
    const y = 40 + depth * (nodeHeight + vSpacing);

    if (!node.children || node.children.length === 0) {
      const x = currentX;
      currentX += nodeWidth + hSpacing;
      return {
        id: node.id,
        label: node.label,
        path: node.path,
        type: node.type,
        badges: node.badges || [],
        x,
        y,
        width: nodeWidth,
        height: nodeHeight,
        children: []
      };
    }

    for (const child of node.children) {
      layoutChildren.push(layoutSubtree(child, depth + 1));
    }

    const firstChild = layoutChildren[0];
    const lastChild = layoutChildren[layoutChildren.length - 1];
    const x = (firstChild.x + lastChild.x) / 2;

    return {
      id: node.id,
      label: node.label,
      path: node.path,
      type: node.type,
      badges: node.badges || [],
      x,
      y,
      width: nodeWidth,
      height: nodeHeight,
      children: layoutChildren
    };
  }

  const layoutRoot = layoutSubtree(root, 0);

  // Compute bounding box
  let maxX = 0;
  let maxY = 0;

  function traverse(n: LayoutNode) {
    if (n.x + n.width > maxX) maxX = n.x + n.width;
    if (n.y + n.height > maxY) maxY = n.y + n.height;
    for (const c of n.children) traverse(c);
  }
  traverse(layoutRoot);

  return {
    root: layoutRoot,
    width: maxX + 60,
    height: maxY + 60
  };
}

