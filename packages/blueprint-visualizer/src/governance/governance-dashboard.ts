import { VisualizationContext, escapeHtml } from "@sitespec/visualization-core";
import { renderDiagnosticViewer } from "./diagnostic-viewer.js";
import { renderApprovalWorkflow } from "./approval-workflow.js";

export function renderGovernanceDashboard(context: VisualizationContext): string {
  const report = context.validationReport;
  const facets = [
    { name: "Business Profile", data: report.completeness.businessProfile },
    { name: "Architecture", data: report.completeness.architecture },
    { name: "Content Model", data: report.completeness.contentModel },
    { name: "Design System", data: report.completeness.designSystem },
    { name: "Compiled SiteSpec", data: report.completeness.siteSpec }
  ];

  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      <div class="card" style="margin-bottom: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h2 class="card-title" style="margin: 0;">Governance & Quality Dashboard</h2>
            <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
              Specification completeness scoring, invariant verification, and human approval sign-off.
            </p>
          </div>
          <div style="display: flex; gap: 8px;">
            <span style="font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 12px; background: #DBEAFE; color: #1D4ED8;">
              STATUS: ${escapeHtml(report.blueprintStatus.toUpperCase())}
            </span>
            <span style="font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 12px; background: ${report.readyForGeneration ? "#DCFCE7" : "#FEF3C7"}; color: ${report.readyForGeneration ? "#15803D" : "#B45309"};">
              ${report.readyForGeneration ? "GENERATION READY" : "REVIEW IN PROGRESS"}
            </span>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 20px;">
          ${facets.map((f) => `
            <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 12px; background: #F8FAFC;">
              <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">${escapeHtml(f.name)}</div>
              <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 6px;">
                <span style="font-size: 20px; font-weight: 700; color: ${f.data.complete ? "#16A34A" : "#64748B"};">${f.data.score}%</span>
                <span style="font-size: 11px; font-weight: 600; color: ${f.data.complete ? "#16A34A" : "#D97706"};">
                  ${f.data.complete ? "✓ Complete" : "Pending"}
                </span>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        ${renderDiagnosticViewer(report.diagnostics)}
        ${renderApprovalWorkflow(context)}
      </div>
    </div>
  `;
}

