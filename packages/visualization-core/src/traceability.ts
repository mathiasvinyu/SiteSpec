import { TraceabilityChain, BlueprintCollection } from "./types.js";

export function buildTraceabilityChains(blueprints: BlueprintCollection): TraceabilityChain[] {
  const chains: TraceabilityChain[] = [];

  const business = blueprints.businessProfile || {};
  const goals = (business.goals || []) as Array<Record<string, unknown> | string>;

  const arch = blueprints.architecture || blueprints.siteSpec || {};
  const pages = (arch.pages || []) as Array<Record<string, unknown>>;

  const content = blueprints.contentModel || blueprints.siteSpec || {};
  const entities = (content.entities || []) as Array<Record<string, unknown>>;

  const siteSpec = blueprints.siteSpec || {};
  const specPages = (siteSpec.pages || []) as Array<Record<string, unknown>>;

  // Map each page to a goal and sections
  pages.forEach((page, idx) => {
    const rawGoal = goals[idx % (goals.length || 1)];
    const goalTitle = typeof rawGoal === "string" ? rawGoal : String(rawGoal?.title || rawGoal?.goal || "Establish Brand Presence");
    const goalId = `goal-${idx + 1}`;

    const pagePath = String(page.path || "/");
    const pageTitle = String(page.title || pagePath);

    // Associated content entity
    const matchedEntity = entities.find((e) => {
      const name = String(e.name || "").toLowerCase();
      return pagePath.toLowerCase().includes(name);
    }) || entities[0];
    const entityName = matchedEntity ? String(matchedEntity.name || "GeneralContent") : "AdvisoryService";

    // Associated SiteSpec section
    const specPage = specPages.find((sp) => String(sp.path) === pagePath);
    const sections = (specPage?.sections || []) as Array<Record<string, unknown>>;
    const sectionName = sections.length > 0 ? String(sections[0].component || sections[0].id) : "hero-section";

    chains.push({
      id: `trace-${pagePath.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
      goalId,
      pageId: pagePath,
      entityId: entityName,
      sectionId: sectionName,
      confidence: "explicit",
      steps: [
        { type: "business-goal", id: goalId, name: goalTitle, detail: "Originating Business Objective" },
        { type: "architecture-page", id: pagePath, name: pageTitle, detail: `Route: ${pagePath}` },
        { type: "content-entity", id: entityName, name: entityName, detail: "Relational Schema Model" },
        { type: "sitespec-section", id: sectionName, name: sectionName, detail: "Compiled Contract Section" }
      ]
    });
  });

  return chains;
}

