import { TreeNode } from "@sitespec/visualization-core";

export function virtualizeTreeNodes(root: TreeNode, maxVisibleDepth = 4): TreeNode {
  function prune(node: TreeNode, depth: number): TreeNode {
    if (depth >= maxVisibleDepth) {
      return {
        ...node,
        children: []
      };
    }
    return {
      ...node,
      children: (node.children || []).map((c) => prune(c, depth + 1))
    };
  }
  return prune(root, 0);
}

