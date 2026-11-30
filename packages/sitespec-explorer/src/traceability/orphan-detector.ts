import { TraceabilityChain } from "@sitespec/visualization-core";

export function findOrphanedElements(chains: TraceabilityChain[]): Array<{ id: string; type: string; reason: string }> {
  const orphans: Array<{ id: string; type: string; reason: string }> = [];

  for (const c of chains) {
    if (c.confidence === "unlinked") {
      const missing = c.steps.filter((step) => step.id === "").map((step) => step.type.replace("-", " "));
      orphans.push({
        id: c.id,
        type: "chain",
        reason: `Chain is broken: no ${missing.join(", no ")} linked to this page.`
      });
    }
  }

  return orphans;
}

