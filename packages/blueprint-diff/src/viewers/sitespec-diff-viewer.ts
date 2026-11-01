import type { BlueprintDiffReport } from '../types.js';
import { renderArchitectureDiff } from './architecture-diff-viewer.js';
import { renderContentDiff } from './content-diff-viewer.js';
import { renderDesignDiff } from './design-diff-viewer.js';

export function renderSiteSpecDiffViewer(report: BlueprintDiffReport): string {
  const { changeSet, impactReport, validationDelta, summary } = report;

  return `
  <div class="diff-viewer-container">
    <header class="diff-header">
      <div class="diff-versions">
        <span class="v-pill v-src">${changeSet.sourceVersion}</span>
        <span class="v-arrow">➔</span>
        <span class="v-pill v-tgt">${changeSet.targetVersion}</span>
      </div>
      <h2>${summary.headline}</h2>
      <div class="stats-bar">
        <span class="stat added">+${changeSet.stats.added} Added</span>
        <span class="stat removed">-${changeSet.stats.removed} Removed</span>
        <span class="stat modified">~${changeSet.stats.modified} Modified</span>
        <span class="stat moved">⇄ ${changeSet.stats.moved} Moved</span>
        <span class="stat renamed">✎ ${changeSet.stats.renamed} Renamed</span>
      </div>
    </header>

    <!-- Executive Summary Card -->
    <section class="card summary-card">
      <h3>Executive Summary</h3>
      <ul>
        ${summary.executiveSummary.map(s => `<li>${s}</li>`).join('')}
      </ul>
    </section>

    <!-- Downstream Impact Analysis Card -->
    <section class="card impact-card ${impactReport.summary.hasBreakingChanges ? 'has-breaking' : ''}">
      <div class="impact-header">
        <h3>Downstream Architectural Blast Radius</h3>
        <span class="badge ${impactReport.summary.hasBreakingChanges ? 'critical' : 'info'}">
          ${impactReport.summary.hasBreakingChanges ? '⚠️ Breaking Changes Detected' : '✅ Non-Breaking Evolution'}
        </span>
      </div>
      <div class="impact-grid">
        ${impactReport.items.map(item => `
          <div class="impact-item impact-${item.severity.toLowerCase()} ${item.breaking ? 'is-breaking' : ''}">
            <div class="impact-meta">
              <span class="badge ${item.severity.toLowerCase()}">${item.severity}</span>
              <span class="target-badge">${item.target}</span>
            </div>
            <h4>${item.title}</h4>
            <p>${item.description}</p>
            <div class="action-box"><strong>Action:</strong> ${item.recommendedAction}</div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Validation Delta -->
    <section class="card validation-card">
      <h3>Validation Health Delta</h3>
      <div class="val-grid">
        <div class="val-box resolved">
          <h4>✅ Issues Resolved (${validationDelta.resolvedIssues.length})</h4>
          ${validationDelta.resolvedIssues.length === 0 ? '<p class="empty-text">None</p>' : `
            <ul>${validationDelta.resolvedIssues.map(i => `<li>${i.message}</li>`).join('')}</ul>
          `}
        </div>
        <div class="val-box introduced">
          <h4>⚠️ New Issues Introduced (${validationDelta.introducedIssues.length})</h4>
          ${validationDelta.introducedIssues.length === 0 ? '<p class="empty-text">None</p>' : `
            <ul>${validationDelta.introducedIssues.map(i => `<li>${i.message}</li>`).join('')}</ul>
          `}
        </div>
      </div>
    </section>

    <!-- Blueprint Sections -->
    <section class="card blueprints-delta-card">
      ${renderArchitectureDiff(changeSet.changes)}
      ${renderContentDiff(changeSet.changes)}
      ${renderDesignDiff(changeSet.changes)}
    </section>
  </div>
  `;
}

