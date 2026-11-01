import { TreeNode, GraphNode, GraphEdge } from "./types.js";

export interface ViewportTransform {
  zoom: number;
  panX: number;
  panY: number;
}

export interface RenderOptions {
  theme?: "light" | "dark";
  interactive?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  enableZoomPan?: boolean;
  activeId?: string;
}

export interface TreeRenderResult {
  svg: string;
  width: number;
  height: number;
  nodes: Array<{ id: string; x: number; y: number; width: number; height: number }>;
}

export interface GraphRenderResult {
  svg: string;
  width: number;
  height: number;
  nodes: Array<{ id: string; x: number; y: number; width: number; height: number }>;
  edges: Array<{ id: string; points: Array<[number, number]> }>;
}

export interface ITreeRenderer {
  render(root: TreeNode, options?: RenderOptions): TreeRenderResult;
}

export interface IGraphRenderer {
  render(nodes: GraphNode[], edges: GraphEdge[], options?: RenderOptions): GraphRenderResult;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

