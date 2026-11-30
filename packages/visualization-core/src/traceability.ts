import { TraceabilityChain, TraceabilityStep, BlueprintCollection } from "./types.js";

type Obj = Record<string, unknown>;

const NOT_LINKED = (type: TraceabilityStep["type"], why: string): TraceabilityStep => ({
  type,
  id: "",
  name: "Not linked",
  detail: why
});

const asObjects = (v: unknown): Obj[] => (Array.isArray(v) ? (v.filter((x) => typeof x === "object" && x !== null) as Obj[]) : []);

/**
 * Builds one lineage chain per architecture page for the legacy multi-document blueprint format:
 * Business objective -> Page -> Content entity -> SiteSpec section.
 *
 * A link is only claimed when the data supports it. Nothing is invented: a step that cannot be resolved is
 * reported as "Not linked", and the chain is marked `unlinked` so orphan detection can surface it.
 *
 *  - `explicit`: every link is declared in the data.
 *  - `derived`: every link resolved, but at least one by a rule (a single objective applies to all pages,
 *    or an entity name appears in the page path).
 *  - `unlinked`: at least one step could not be resolved.
 *
 * Real SiteSpec documents are traced by `deriveTraceability` in core instead, which reads audiences,
 * goals and research evidence that the page declares.
 */
export function buildTraceabilityChains(blueprints: BlueprintCollection): TraceabilityChain[] {
  const goals = (Array.isArray((blueprints.businessProfile || {}).goals) ? (blueprints.businessProfile as Obj).goals : []) as Array<Obj | string>;

  const arch = (blueprints.architecture || blueprints.siteSpec || {}) as Obj;
  const pages = asObjects(arch.pages);

  const content = (blueprints.contentModel || blueprints.siteSpec || {}) as Obj;
  const entities = asObjects(content.entities);

  const specPages = asObjects((blueprints.siteSpec || {}).pages);

  const goalTitle = (g: Obj | string): string => (typeof g === "string" ? g : String(g.title || g.goal || g.name || ""));

  return pages.map((page) => {
    const pagePath = String(page.path || "/");
    const pageTitle = String(page.title || pagePath);
    let derived = false;
    let unlinked = false;

    // Objective: declared by the page, else the single objective if there is only one, else unresolved.
    let goalStep: TraceabilityStep;
    const declared = page.goalId ?? page.goal ?? (Array.isArray(page.goalIds) ? page.goalIds[0] : undefined);
    const declaredGoal = declared === undefined ? undefined : goals.find((g) => typeof g !== "string" && (g.id === declared || goalTitle(g) === declared));
    if (declaredGoal !== undefined) {
      goalStep = { type: "business-goal", id: String((declaredGoal as Obj).id || declared), name: goalTitle(declaredGoal), detail: "Declared by the page" };
    } else if (goals.length === 1) {
      derived = true;
      goalStep = { type: "business-goal", id: "goal-1", name: goalTitle(goals[0]), detail: "Only business objective, applied to every page" };
    } else {
      unlinked = true;
      goalStep = NOT_LINKED("business-goal", goals.length === 0 ? "No business objectives defined" : "Page does not say which objective it serves");
    }

    // Entity: matched only when its name appears in the page path.
    const matched = entities.find((e) => {
      const name = String(e.name || "").toLowerCase();
      return name.length > 0 && pagePath.toLowerCase().includes(name);
    });
    let entityStep: TraceabilityStep;
    if (matched) {
      derived = true;
      entityStep = { type: "content-entity", id: String(matched.name), name: String(matched.name), detail: "Entity name appears in the route" };
    } else {
      unlinked = true;
      entityStep = NOT_LINKED("content-entity", "No content entity matches this page");
    }

    // Section: the first section of the SiteSpec page with the same path.
    const specPage = specPages.find((sp) => String(sp.path) === pagePath);
    const section = asObjects(specPage?.sections)[0];
    let sectionStep: TraceabilityStep;
    if (section) {
      const name = String(section.component || section.id);
      sectionStep = { type: "sitespec-section", id: String(section.id || name), name, detail: "Compiled contract section" };
    } else {
      unlinked = true;
      sectionStep = NOT_LINKED("sitespec-section", "No SiteSpec page with this route has sections");
    }

    const pageStep: TraceabilityStep = { type: "architecture-page", id: pagePath, name: pageTitle, detail: `Route: ${pagePath}` };

    return {
      id: `trace-${pagePath.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
      goalId: goalStep.id || undefined,
      pageId: pagePath,
      entityId: entityStep.id || undefined,
      sectionId: sectionStep.id || undefined,
      confidence: unlinked ? "unlinked" : derived ? "derived" : "explicit",
      steps: [goalStep, pageStep, entityStep, sectionStep]
    };
  });
}
