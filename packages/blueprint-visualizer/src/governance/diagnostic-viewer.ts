import { DiagnosticItem, escapeHtml } from "@sitespec/visualization-core";

export function renderDiagnosticViewer(diagnostics: DiagnosticItem[]): string {
  if (diagnostics.length === 0) {
    return `
      <div class="card">
        <h3 class="card-title">Validation Diagnostics</h3>
        <div style="font-size: 13px; color: #16A34A; background: #DCFCE7; padding: 12px; border-radius: 6px;">
          ✓ Zero errors or schema warnings detected. All blueprint invariants passed.
        </div>
      </div>
    `;
  }

  return `
    <div class="card">
      <h3 class="card-title">Validation Diagnostics (${diagnostics.length})</h3>
      <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
        ${diagnostics.map((d) => {
          const isError = d.level === "error";
          const bg = isError ? "#FEE2E2" : "#FEF9C3";
          const color = isError ? "#B91C1C" : "#A16207";
          const icon = isError ? "❌" : "⚠️";

          return `
            <div style="background: ${bg}; border-left: 4px solid ${color}; padding: 10px 12px; border-radius: 4px; font-size: 13px;">
              <div style="display: flex; justify-content: space-between; font-weight: 700; color: ${color};">
                <span>${icon} ${escapeHtml(d.facet.toUpperCase())}</span>
                <span style="font-size: 11px; text-transform: uppercase;">${escapeHtml(d.level)}</span>
              </div>
              <div style="margin-top: 4px; color: var(--text-primary);">${escapeHtml(d.message)}</div>
              ${d.recommendation ? `<div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">Recommendation: ${escapeHtml(d.recommendation)}</div>` : ""}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

