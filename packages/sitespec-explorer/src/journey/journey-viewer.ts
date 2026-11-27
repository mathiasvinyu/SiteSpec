import { VisualizationContext, GraphNode, GraphEdge, escapeHtml } from "@sitespec/visualization-core";
import { computeDagLayout } from "@sitespec/graph-renderer";
import { deriveTraceability } from "@sitespec/core";

const MAX_LABEL = 24;
const clip = (s: string): string => (s.length > MAX_LABEL ? `${s.slice(0, MAX_LABEL - 1)}…` : s);

function card(title: string, body: string): string {
  return `
    <div class="card" style="margin-bottom: 16px;">
      <h2 class="card-title">${escapeHtml(title)}</h2>
      ${body}
    </div>`;
}

function gapList(label: string, items: string[]): string {
  if (items.length === 0) return "";
  return `<li><strong>${escapeHtml(label)}:</strong> ${items.map((i) => `<code>${escapeHtml(i)}</code>`).join(", ")}</li>`;
}

/**
 * Audience -> page -> goal traceability, derived entirely from the SiteSpec.
 * Nothing is drawn that the spec does not say.
 */
export function renderJourneyViewer(context: VisualizationContext): string {
  const spec = context.blueprints.siteSpec;
  const t = deriveTraceability(spec);

  if (!spec || t.audiences.length === 0) {
    return card(
      "Audience Journeys",
      `<p style="font-size: 13px; color: var(--text-secondary);">
        No audiences were found. Load a SiteSpec that defines <code>site.audiences</code> to see who the site serves and what each audience is meant to do.
      </p>`
    );
  }

  const intro = `
    <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
      Which pages serve each audience and which conversion goals they support, as declared in the specification.
    </p>`;

  if (!t.inUse) {
    const list = t.audiences.map((a) => `<li><strong>${escapeHtml(a.name)}</strong></li>`).join("");
    return card(
      "Audience Journeys",
      `${intro}
       <p style="font-size: 13px; margin-top: 12px;"><strong>Pages are not mapped yet.</strong> Add <code>audienceIds</code> and <code>goalIds</code> to pages to trace each audience through the site.</p>
       <ul style="font-size: 13px; margin: 8px 0 0 18px;">${list}</ul>`
    );
  }

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const pageIdsInUse = new Set<string>();
  t.audiences.forEach((a) => a.pageIds.forEach((p) => pageIdsInUse.add(p)));
  t.goals.forEach((g) => g.supportingPageIds.forEach((p) => pageIdsInUse.add(p)));

  const meta: Record<string, { sub: string; unsupported?: boolean }> = {};
  t.audiences.forEach((a) => {
    nodes.push({ id: `aud:${a.id}`, label: a.name, category: "business-goal", status: a.pageIds.length === 0 ? "warning" : "valid" });
    meta[`aud:${a.id}`] = { sub: `${a.pageIds.length} page(s)` };
  });
  t.pages.filter((p) => pageIdsInUse.has(p.id)).forEach((p) => {
    // Collection detail pages carry a template placeholder as their title; show the route instead.
    const label = p.title.includes("{") ? p.path || p.id : p.title;
    nodes.push({ id: `page:${p.id}`, label, category: "journey-step" });
    meta[`page:${p.id}`] = { sub: p.evidenceIds.length ? `${p.evidenceIds.length} evidence` : p.path };
  });
  t.goals.forEach((g) => {
    nodes.push({ id: `goal:${g.id}`, label: g.name, category: "business-goal", status: g.supportingPageIds.length === 0 ? "warning" : "valid" });
    meta[`goal:${g.id}`] = { sub: g.priority };
  });

  let n = 0;
  t.audiences.forEach((a) =>
    a.pageIds.forEach((p) => edges.push({ id: `e${n++}`, source: `aud:${a.id}`, target: `page:${p}`, kind: "journey-transition", directed: true }))
  );
  t.goals.forEach((g) =>
    g.supportingPageIds.forEach((p) => edges.push({ id: `e${n++}`, source: `page:${p}`, target: `goal:${g.id}`, kind: "journey-transition", directed: true }))
  );

  const layout = computeDagLayout(nodes, edges);
  const byId = new Map(nodes.map((x) => [x.id, x]));

  const edgeSvgs = layout.edges.map((e) => {
    const [p1, p2] = e.points;
    const midY = (p1[1] + p2[1]) / 2;
    return `<path d="M ${p1[0]} ${p1[1]} C ${p1[0]} ${midY}, ${p2[0]} ${midY}, ${p2[0]} ${p2[1]}" fill="none" stroke="#2563EB" stroke-width="1.5" opacity="0.7" marker-end="url(#journey-arrow)" />`;
  });

  const nodeSvgs = layout.nodes.map((ln) => {
    const data = byId.get(ln.id)!;
    const stroke = data.status === "warning" ? "#D97706" : ln.id.startsWith("aud:") ? "#7C3AED" : ln.id.startsWith("goal:") ? "#16A34A" : "#2563EB";
    return `
      <g class="journey-node">
        <title>${escapeHtml(data.label)}</title>
        <rect x="${ln.x}" y="${ln.y}" width="${ln.width}" height="${ln.height}" rx="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="2" />
        <text x="${ln.x + ln.width / 2}" y="${ln.y + ln.height / 2 - 2}" font-size="12" font-weight="600" fill="#0F172A" text-anchor="middle">${escapeHtml(clip(data.label))}</text>
        <text x="${ln.x + ln.width / 2}" y="${ln.y + ln.height / 2 + 14}" font-size="10" fill="#64748B" text-anchor="middle">${escapeHtml(clip(meta[ln.id]?.sub ?? ""))}</text>
      </g>`;
  });

  const gaps = [
    gapList("Pages serving no audience", t.gaps.pagesWithoutAudience),
    gapList("Audiences with no page", t.gaps.unservedAudiences),
    gapList("Goals with no supporting page", t.gaps.goalsWithoutSupport),
    gapList("Research findings used by no page", t.gaps.uncitedFindings)
  ].join("");

  const gapCard = gaps
    ? card("Gaps", `<ul style="font-size: 13px; margin-left: 18px; line-height: 1.7;">${gaps}</ul>`)
    : card("Gaps", `<p style="font-size: 13px; color: #16A34A;">Every audience is served, every goal is supported, and every page is mapped.</p>`);

  const audienceCards = t.audiences
    .map((a) => {
      const needs = a.needs.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
      const findings = a.findings.length
        ? `<div style="font-size: 12px; font-weight: 700; margin-top: 10px;">Research</div>
           <ul style="font-size: 12px; margin-left: 18px;">${a.findings
             .map((f) => `<li>${escapeHtml(f.statement)} <span style="color: var(--text-muted);">(${escapeHtml(f.confidence)} confidence)</span></li>`)
             .join("")}</ul>`
        : "";
      return `
        <div style="border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; background: #FFFFFF;">
          <div style="font-weight: 700; font-size: 14px;">${escapeHtml(a.name)}</div>
          <div style="font-size: 12px; font-weight: 700; margin-top: 8px;">Needs</div>
          <ul style="font-size: 12px; margin-left: 18px;">${needs}</ul>
          ${findings}
        </div>`;
    })
    .join("");

  return `
    ${card("Audience Journeys", intro)}
    <div class="card" style="display: flex; justify-content: center; background: #FAFBFD; padding: 32px; overflow: auto;">
      <svg width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" style="font-family: -apple-system, sans-serif;">
        <defs>
          <marker id="journey-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563EB" />
          </marker>
        </defs>
        <g class="edges">${edgeSvgs.join("\n")}</g>
        <g class="nodes">${nodeSvgs.join("\n")}</g>
      </svg>
    </div>
    ${gapCard}
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">${audienceCards}</div>
  `;
}
