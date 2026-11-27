import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { assessSiteSpec } from "./spec-assessment.js";

export const ATTESTATIONS: Array<{ key: string; label: string }> = [
  { key: "architecture-reviewed", label: "I have reviewed the sitemap and navigation hierarchy" },
  { key: "content-model-reviewed", label: "I have reviewed the content types, relationships and taxonomies" },
  { key: "design-tokens-reviewed", label: "I have reviewed the design tokens and contrast results" },
  { key: "traceability-reviewed", label: "I have reviewed audience, goal and evidence traceability" }
];

/**
 * Browser behaviour for the approval card. `isReady` and `buildManifest` are pure so
 * they can be tested without a DOM; the DOM wiring only runs when `document` exists.
 */
export const APPROVAL_SCRIPT = `
function isReady(s) {
  return Boolean(s.gatesPass) && s.reviewer.trim().length > 0 && s.attestations.length > 0 && s.attestations.every(Boolean);
}
function buildManifest(s) {
  return {
    manifestVersion: "1.0.0",
    specHash: s.specHash,
    approvedAt: s.now,
    approver: s.reviewer.trim(),
    notes: s.notes.trim() || undefined,
    signedChecklist: s.checklist,
    automatedGates: s.gates
  };
}
function initApproval() {
  var root = document.getElementById("approval-root");
  if (!root) return;
  var button = root.querySelector("[data-approve]");
  var reviewer = root.querySelector("[data-reviewer]");
  var notes = root.querySelector("[data-notes]");
  var boxes = Array.prototype.slice.call(root.querySelectorAll("[data-attest]"));
  var gates = JSON.parse(root.getAttribute("data-gates") || "{}");
  var gatesPass = root.getAttribute("data-gates-pass") === "true";
  function state() {
    var checklist = {};
    boxes.forEach(function (b) { checklist[b.getAttribute("data-attest")] = b.checked; });
    return {
      gatesPass: gatesPass, gates: gates, specHash: root.getAttribute("data-spec-hash"),
      reviewer: reviewer.value, notes: notes.value,
      attestations: boxes.map(function (b) { return b.checked; }), checklist: checklist,
      now: new Date().toISOString()
    };
  }
  function refresh() { button.disabled = !isReady(state()); }
  boxes.forEach(function (b) { b.addEventListener("change", refresh); });
  reviewer.addEventListener("input", refresh);
  button.addEventListener("click", function () {
    var s = state();
    if (!isReady(s)) return;
    var blob = new Blob([JSON.stringify(buildManifest(s), null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "approval-manifest-" + s.specHash.slice(0, 8) + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  refresh();
}
if (typeof document !== "undefined") { initApproval(); }
`;

function row(ok: boolean | undefined, label: string, detail: string): string {
  const mark = ok === undefined ? "ℹ" : ok ? "✓" : "✗";
  const color = ok === undefined ? "#64748B" : ok ? "#16A34A" : "#DC2626";
  return `
    <div style="display: flex; gap: 8px; font-size: 13px; align-items: baseline;">
      <span style="color: ${color}; font-weight: 700; width: 14px;">${mark}</span>
      <span><strong>${escapeHtml(label)}</strong> <span style="color: var(--text-secondary);">${escapeHtml(detail)}</span></span>
    </div>`;
}

export function renderApprovalWorkflow(context: VisualizationContext): string {
  const spec = context.blueprints.siteSpec;
  if (!spec) {
    return `
    <div class="card">
      <h3 class="card-title">Human Review & Approval Gate</h3>
      <p style="font-size: 13px; color: var(--text-secondary);">No compiled SiteSpec is loaded, so there is nothing to approve yet.</p>
    </div>`;
  }

  const a = assessSiteSpec(spec);
  const t = a.traceability;
  const gates = { specValidates: a.valid, contentHashMatches: a.hashMatches };
  const gatesPass = a.valid && a.hashMatches;
  const hex = a.contentHash.replace(/^sha256:/, "");

  const traceDetail = t.inUse
    ? `${t.pages.length} pages, ${t.audiences.length} audiences, ${t.goals.length} goals; ` +
      `${t.gaps.pagesWithoutAudience.length + t.gaps.unservedAudiences.length + t.gaps.goalsWithoutSupport.length} gap(s)`
    : "not configured (optional): pages declare no audiences";
  const evidenceDetail = `${t.evidence.pagesCitingEvidence} of ${t.evidence.pageCount} pages cite research; ${t.evidence.citedFindingCount} of ${t.evidence.findingCount} findings used`;

  const recorded = a.recordedApproval
    ? `Recorded in the spec: ${a.recordedApproval.approvedBy} on ${a.recordedApproval.approvedAt} (status: ${a.lifecycle}).`
    : `No approval is recorded in the spec (status: ${a.lifecycle}).`;

  return `
    <div class="card" id="approval-root"
      data-spec-hash="${escapeHtml(hex)}"
      data-gates-pass="${gatesPass}"
      data-gates="${escapeHtml(JSON.stringify(gates))}">
      <h3 class="card-title">Human Review & Approval Gate</h3>
      <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
        Human review and approval are required before deterministic generation. ${escapeHtml(recorded)}
      </p>

      <div style="background: #F8FAFC; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; margin-bottom: 12px;">
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 8px;">Automated checks (computed now)</div>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          ${row(a.valid, "Specification validates", `${a.errorCount} error(s), ${a.warningCount} warning(s)`)}
          ${row(a.hashMatches, "Content hash matches", a.hashMatches ? "stored hash equals canonical digest" : "stored hash differs from the canonical digest")}
          ${row(undefined, "Traceability", traceDetail)}
          ${row(undefined, "Research evidence", evidenceDetail)}
        </div>
      </div>

      <div style="background: #F8FAFC; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; margin-bottom: 12px;">
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 8px;">Reviewer attestations</div>
        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; margin-bottom: 12px;">
          ${ATTESTATIONS.map(
            (x) => `<label style="display: flex; align-items: center; gap: 8px;"><input type="checkbox" data-attest="${x.key}" /> ${escapeHtml(x.label)}</label>`
          ).join("")}
        </div>
        <input data-reviewer type="text" placeholder="Reviewer name and role" style="width: 100%; padding: 8px; margin-bottom: 8px; border: 1px solid var(--border-strong); border-radius: 6px; font-size: 13px;" />
        <textarea data-notes placeholder="Notes (optional)" rows="2" style="width: 100%; padding: 8px; border: 1px solid var(--border-strong); border-radius: 6px; font-size: 13px;"></textarea>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
        <span style="font-size: 12px; color: var(--text-muted);">
          ${gatesPass ? "Automated checks pass. Complete the attestations to enable the manifest." : "Resolve the failing automated checks before approval."}
          This downloads a record bound to content hash ${escapeHtml(hex.slice(0, 12))}… It is tamper-evident, not a cryptographic signature.
        </span>
        <button data-approve disabled style="padding: 8px 16px; background: var(--action-primary); color: #FFFFFF; border: none; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; white-space: nowrap;">
          Download approval manifest
        </button>
      </div>
      <script>${APPROVAL_SCRIPT}</script>
    </div>
  `;
}
