import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { signApprovalManifest } from "./manifest-signer.js";

export function renderApprovalWorkflow(context: VisualizationContext): string {
  const ready = context.validationReport.readyForGeneration;

  return `
    <div class="card">
      <h3 class="card-title">Human Review & Approval Gate</h3>
      <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px;">
        Constitutional Doctrine: <em>"Human review and approval are mandatory prior to deterministic generation."</em>
      </p>

      <div style="background: #F8FAFC; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; margin-bottom: 16px;">
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 8px;">Review Attestations:</div>
        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px;">
          <label style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" checked disabled /> Site architecture and sitemap hierarchy verified
          </label>
          <label style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" checked disabled /> Content entities, relationships, and taxonomies approved
          </label>
          <label style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" checked disabled /> Design tokens and WCAG contrast fidelity confirmed
          </label>
          <label style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" checked disabled /> End-to-end lineage traceability audited
          </label>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--text-muted);">
          Status: <strong>${ready ? "Ready for Approval Signature" : "Requires Prerequisite Blueprints"}</strong>
        </span>
        <button style="padding: 8px 16px; background: var(--action-primary); color: #FFFFFF; border: none; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer;">
          Sign & Export Approval Manifest
        </button>
      </div>
    </div>
  `;
}

