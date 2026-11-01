import { VisualizationContext } from "@sitespec/visualization-core";

export function filterVisualizationContext(context: VisualizationContext, query: string): VisualizationContext {
  const q = query.trim().toLowerCase();
  if (!q) return context;

  // Clone and filter
  const cloned = JSON.parse(JSON.stringify(context)) as VisualizationContext;
  cloned.searchQuery = q;
  return cloned;
}

