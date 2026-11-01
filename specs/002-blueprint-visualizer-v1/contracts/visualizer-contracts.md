# Contracts: Blueprint Visualizer Interfaces

## 1. Renderer Contracts (`packages/visualization-core`)

```typescript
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
  nodes: Array<{ id: string; x: number; y: number }>;
  edges: Array<{ id: string; points: Array<[number, number]> }>;
}

export interface ITreeRenderer {
  render(root: TreeNode, options?: RenderOptions): TreeRenderResult;
}

export interface IGraphRenderer {
  render(nodes: GraphNode[], edges: GraphEdge[], options?: RenderOptions): GraphRenderResult;
}
```

## 2. Blueprint Visualizer Service Contract (`packages/blueprint-visualizer`)

```typescript
export interface VisualizerConfig {
  outputDir?: string;
  format?: "html" | "svg" | "json";
  theme?: "light" | "dark";
  standalone?: boolean;
}

export interface IBlueprintVisualizer {
  loadContext(sources: {
    businessProfilePath?: string;
    architectureBlueprintPath?: string;
    contentModelBlueprintPath?: string;
    designSystemBlueprintPath?: string;
    siteSpecPath?: string;
  }): Promise<VisualizationContext>;

  renderView(view: ViewMode, context: VisualizationContext): string;

  generateStandaloneBundle(context: VisualizationContext, config?: VisualizerConfig): Promise<string>;

  validateGovernance(context: VisualizationContext): ValidationReport;

  signApproval(context: VisualizationContext, approver: string, notes?: string): ApprovalManifest;
}
```

## 3. CLI Integration Contract (`sitespec visualize`)

```bash
# Preview visualizer in interactive browser mode
sitespec visualize [path-to-blueprint-or-sitespec] --port 4200

# Export standalone HTML review bundle
sitespec visualize export [path-to-blueprint-or-sitespec] --out dist/blueprint-review.html

# Audit validation and governance indicators
sitespec visualize audit [path-to-blueprint-or-sitespec] --json
```

