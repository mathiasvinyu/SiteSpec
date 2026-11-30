import { escapeHtml } from "@sitespec/visualization-core";
import { deriveTraceability } from "@sitespec/core";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : []);
const text = (v: unknown): string => (typeof v === "string" ? v : "");

/** True for a real SiteSpec document (audiences declared on the site, pages with ids), as opposed to a legacy blueprint. */
export function isSiteSpecDocument(doc: unknown): boolean {
  const d = obj(doc);
  return Array.isArray(d.pages) && Array.isArray(obj(d.site).audiences);
}

const chip = (label: string, bg: string, fg: string): string =>
  `<span style="font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; background: ${bg}; color: ${fg};">${escapeHtml(label)}</span>`;

/**
 * Lineage for a real SiteSpec: Goal <- Page <- Audience, and Page <- Finding <- Source.
 * Every value shown is read from the spec; the gaps are the real validator rules (unserved audience, uncited
 * finding, and so on), and an empty section says so rather than showing sample data.
 */
export function renderSpecLineage(spec: unknown): string {
  const s = obj(spec);
  const report = deriveTraceability(s);
  const research = obj(s.research);
  const findings = new Map(list(research.findings).map((f) => [text(f.id), f]));
  const sources = new Map(list(research.sources).map((src) => [text(src.id), src]));
  const goalName = new Map(report.goals.map((g) => [g.id, g.name]));
  const audienceName = new Map(report.audiences.map((a) => [a.id, a.name]));

  const gapGroups: Array<[string, string[]]> = [
    ["Audiences no page serves", report.gaps.unservedAudiences],
    ["Pages that name no audience", report.gaps.pagesWithoutAudience],
    ["Goals no page supports", report.gaps.goalsWithoutSupport],
    ["Findings no page cites", report.gaps.uncitedFindings]
  ];
  const gapCount = gapGroups.reduce((n, [, ids]) => n + ids.length, 0);
  const ev = report.evidence;

  const tile = (label: string, value: string): string => `
    <div style="flex: 1; min-width: 150px; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 12px; background: #F8FAFC;">
      <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">${escapeHtml(label)}</div>
      <div style="font-size: 20px; font-weight: 700; margin-top: 4px;">${escapeHtml(value)}</div>
    </div>`;

  const header = `
    <div class="card">
      <h2 class="card-title" style="margin: 0;">Specification Lineage & Traceability</h2>
      <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
        How each page traces back to the audiences it serves, the goals it supports and the research that justifies it.
      </p>
    </div>`;

  if (!report.inUse) {
    return `
      <div style="display: flex; flex-direction: column; gap: 20px;" data-lineage="spec">
        ${header}
        <div class="card" data-lineage-empty>
          <h3 class="card-title">Research traceability is not in use yet</h3>
          <p style="font-size: 13px; color: var(--text-secondary);">
            No page declares <code>audienceIds</code>, so nothing can be traced. Add the audiences each page serves,
            the goals it supports and the research findings that justify it, and this view fills in.
          </p>
        </div>
      </div>`;
  }

  const rows = report.pages.map((p) => {
    const cited = p.evidenceIds.map((id) => ({ id, finding: findings.get(id) }));
    return `
      <div class="card" style="margin-bottom: 0; padding: 16px;" data-lineage-page="${escapeHtml(p.id)}">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px;">
          <div style="font-size: 14px; font-weight: 700;">${escapeHtml(p.title)} <span style="font-weight: 400; font-family: monospace; font-size: 12px; color: var(--text-muted);">${escapeHtml(p.path)}</span></div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${p.goalIds.length ? p.goalIds.map((g) => chip(`Goal: ${goalName.get(g) ?? g}`, "#DCFCE7", "#15803D")).join("") : chip("No goal", "#F1F5F9", "#64748B")}
          </div>
        </div>
        ${p.purpose ? `<div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${escapeHtml(p.purpose)}</div>` : ""}
        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;">
          ${p.audienceIds.length ? p.audienceIds.map((a) => chip(`Audience: ${audienceName.get(a) ?? a}`, "#DBEAFE", "#1D4ED8")).join("") : chip("No audience named", "#FEF2F2", "#B91C1C")}
        </div>
        <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 6px;">
          ${cited.length === 0 ? `<div style="font-size: 12px; color: var(--text-muted);">No research cited for this page.</div>` : cited.map(({ id, finding }) => {
            if (!finding) return `<div style="font-size: 12px; color: #B91C1C;">Cites ${escapeHtml(id)}, which is not a finding in this spec.</div>`;
            const srcs = (Array.isArray(finding.sourceIds) ? finding.sourceIds : []).map((sid) => sources.get(String(sid))).filter(Boolean) as Obj[];
            return `
              <div style="border-left: 3px solid #A5B4FC; padding: 4px 10px; background: #F8FAFC;">
                <div style="font-size: 12px; font-weight: 600;">${escapeHtml(text(finding.statement))} ${chip(text(finding.confidence) || "unrated", "#EEF2FF", "#4338CA")}</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${srcs.length ? srcs.map((x) => `${escapeHtml(text(x.type))}: ${escapeHtml(text(x.title))}`).join(" · ") : "No source recorded"}</div>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }).join("");

  return `
    <div style="display: flex; flex-direction: column; gap: 20px;" data-lineage="spec">
      ${header}
      <div style="display: flex; gap: 12px; flex-wrap: wrap;">
        ${tile("Pages naming an audience", `${ev.pageCount - report.gaps.pagesWithoutAudience.length} of ${ev.pageCount}`)}
        ${tile("Findings cited by a page", `${ev.citedFindingCount} of ${ev.findingCount}`)}
        ${tile("Pages citing research", `${ev.pagesCitingEvidence} of ${ev.pageCount}`)}
        ${tile("Goals supported", `${report.goals.length - report.gaps.goalsWithoutSupport.length} of ${report.goals.length}`)}
      </div>
      <div class="card" data-lineage-gaps>
        <h3 class="card-title">${gapCount === 0 ? "No gaps" : `${gapCount} gap${gapCount === 1 ? "" : "s"} to close`}</h3>
        ${gapCount === 0
          ? `<p style="font-size: 13px; color: var(--text-secondary);">Every audience is served, every goal is supported and every finding is cited.</p>`
          : gapGroups.filter(([, ids]) => ids.length).map(([label, ids]) => `
              <div style="margin-top: 8px; font-size: 13px;"><strong>${escapeHtml(label)}:</strong> ${ids.map((id) => escapeHtml(audienceName.get(id) ?? goalName.get(id) ?? id)).join(", ")}</div>`).join("")}
      </div>
      <div style="display: flex; flex-direction: column; gap: 12px;">${rows}</div>
    </div>`;
}
