import { ViewMode, VisualizationContext } from "@sitespec/visualization-core";

export type ViewRenderer = (context: VisualizationContext) => string;

export class VisualizationRegistry {
  private renderers = new Map<ViewMode, ViewRenderer>();

  register(mode: ViewMode, renderer: ViewRenderer): void {
    this.renderers.set(mode, renderer);
  }

  get(mode: ViewMode): ViewRenderer | undefined {
    return this.renderers.get(mode);
  }

  has(mode: ViewMode): boolean {
    return this.renderers.has(mode);
  }

  listRegistered(): ViewMode[] {
    return Array.from(this.renderers.keys());
  }
}

export const globalRegistry = new VisualizationRegistry();

