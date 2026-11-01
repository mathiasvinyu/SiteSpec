import { TraceabilityChain } from "@sitespec/visualization-core";

export function findOrphanedElements(chains: TraceabilityChain[]): Array<{ id: string; type: string; reason: string }> {
  const orphans: Array<{ id: string; type: string; reason: string }> = [];

  for (const c of chains) {
    if (c.confidence === "unlinked") {
      orphans.push({
        id: c.id,
        type: "section",
        reason: "Section exists in SiteSpec without upstream architecture or business objective mapping."
      });
    }
  }

  return orphans;
}

