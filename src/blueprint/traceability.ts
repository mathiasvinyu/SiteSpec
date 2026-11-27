/**
 * Derives audience -> page -> goal -> evidence traceability from a SiteSpec.
 *
 * Pure and defensive: it accepts any parsed document (visualizers may hand it a
 * spec that has not passed validation) and never throws.
 */

export interface TraceabilityAudience {
  id: string;
  name: string;
  needs: string[];
  pageIds: string[];
  findings: Array<{ id: string; statement: string; confidence: string }>;
}

export interface TraceabilityGoal {
  id: string;
  name: string;
  priority: string;
  targetPageId?: string;
  /** Pages that declare the goal plus the goal's own target page. */
  supportingPageIds: string[];
}

export interface TraceabilityPage {
  id: string;
  title: string;
  path: string;
  kind: string;
  purpose?: string;
  audienceIds: string[];
  goalIds: string[];
  evidenceIds: string[];
}

export interface TraceabilityReport {
  /** True once at least one page declares audienceIds. */
  inUse: boolean;
  pages: TraceabilityPage[];
  audiences: TraceabilityAudience[];
  goals: TraceabilityGoal[];
  gaps: {
    pagesWithoutAudience: string[];
    unservedAudiences: string[];
    goalsWithoutSupport: string[];
    uncitedFindings: string[];
  };
  evidence: {
    findingCount: number;
    citedFindingCount: number;
    pagesCitingEvidence: number;
    pageCount: number;
  };
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strs = (v: unknown): string[] => arr(v).filter((x): x is string => typeof x === "string");

/** Page ids in the order they first appear in navigation, then the rest in spec order. */
function navigationOrder(spec: Obj, pageIds: string[]): string[] {
  const seen = new Set<string>();
  const order: string[] = [];
  const visit = (items: unknown[]): void => {
    for (const item of items) {
      if (!isObj(item)) continue;
      const pid = str(item.pageId);
      if (pid && pageIds.includes(pid) && !seen.has(pid)) {
        seen.add(pid);
        order.push(pid);
      }
      visit(arr(item.children));
    }
  };
  for (const nav of arr(spec.navigation)) {
    if (isObj(nav)) visit(arr(nav.items));
  }
  for (const pid of pageIds) if (!seen.has(pid)) order.push(pid);
  return order;
}

export function deriveTraceability(spec: unknown): TraceabilityReport {
  const doc: Obj = isObj(spec) ? spec : {};
  const site: Obj = isObj(doc.site) ? doc.site : {};

  const rawPages = arr(doc.pages).filter(isObj);
  const byId = new Map<string, TraceabilityPage>();
  for (const p of rawPages) {
    const id = str(p.id);
    if (!id) continue;
    byId.set(id, {
      id,
      title: str(p.title) || id,
      path: str(p.path),
      kind: str(p.kind),
      purpose: str(p.purpose) || undefined,
      audienceIds: strs(p.audienceIds),
      goalIds: strs(p.goalIds),
      evidenceIds: strs(p.evidenceIds)
    });
  }
  const ordered = navigationOrder(doc, [...byId.keys()]).map((id) => byId.get(id)!);

  const research: Obj = isObj(doc.research) ? doc.research : {};
  const findings = arr(research.findings)
    .filter(isObj)
    .map((f) => ({
      id: str(f.id),
      statement: str(f.statement),
      confidence: str(f.confidence),
      audienceIds: strs(f.audienceIds)
    }))
    .filter((f) => f.id);

  const audiences: TraceabilityAudience[] = arr(site.audiences)
    .filter(isObj)
    .map((a) => {
      const id = str(a.id);
      return {
        id,
        name: str(a.name) || id,
        needs: strs(a.needs),
        pageIds: ordered.filter((p) => p.audienceIds.includes(id)).map((p) => p.id),
        findings: findings
          .filter((f) => f.audienceIds.includes(id))
          .map((f) => ({ id: f.id, statement: f.statement, confidence: f.confidence }))
      };
    })
    .filter((a) => a.id);

  const goals: TraceabilityGoal[] = arr(site.goals)
    .filter(isObj)
    .map((g) => {
      const id = str(g.id);
      const target = str(g.targetPageId) || undefined;
      const support = new Set(ordered.filter((p) => p.goalIds.includes(id)).map((p) => p.id));
      if (target && byId.has(target)) support.add(target);
      return {
        id,
        name: str(g.name) || id,
        priority: str(g.priority),
        targetPageId: target,
        supportingPageIds: ordered.filter((p) => support.has(p.id)).map((p) => p.id)
      };
    })
    .filter((g) => g.id);

  const inUse = ordered.some((p) => p.audienceIds.length > 0);
  const cited = new Set<string>();
  ordered.forEach((p) => p.evidenceIds.forEach((e) => cited.add(e)));

  return {
    inUse,
    pages: ordered,
    audiences,
    goals,
    gaps: {
      pagesWithoutAudience: inUse ? ordered.filter((p) => p.kind !== "system" && p.audienceIds.length === 0).map((p) => p.id) : [],
      unservedAudiences: inUse ? audiences.filter((a) => a.pageIds.length === 0).map((a) => a.id) : [],
      goalsWithoutSupport: goals.filter((g) => g.supportingPageIds.length === 0).map((g) => g.id),
      uncitedFindings: findings.filter((f) => !cited.has(f.id)).map((f) => f.id)
    },
    evidence: {
      findingCount: findings.length,
      citedFindingCount: findings.filter((f) => cited.has(f.id)).length,
      pagesCitingEvidence: ordered.filter((p) => p.evidenceIds.length > 0).length,
      pageCount: ordered.length
    }
  };
}
