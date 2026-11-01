import type { BlueprintDiffReport } from './types.js';

export function formatTerminalDiff(report: BlueprintDiffReport): string {
  const { changeSet, impactReport, validationDelta, summary } = report;
  const lines: string[] = [];

  lines.push('======================================================================');
  lines.push(` SITESPEC BLUEPRINT DIFF: ${changeSet.sourceVersion}  ➔  ${changeSet.targetVersion}`);
  lines.push('======================================================================');
  lines.push('');
  lines.push(`SUMMARY: ${summary.headline}`);
  lines.push(`Stats: +${changeSet.stats.added} Added | -${changeSet.stats.removed} Removed | ~${changeSet.stats.modified} Modified | ⇄ ${changeSet.stats.moved} Moved | ✎ ${changeSet.stats.renamed} Renamed`);
  lines.push('');

  lines.push('--- EXECUTIVE HIGHLIGHTS ---');
  for (const h of summary.executiveSummary) {
    lines.push(` • ${h}`);
  }
  lines.push('');

  if (changeSet.changes.length > 0) {
    lines.push('--- DETAILED SEMANTIC CHANGES ---');
    for (const c of changeSet.changes) {
      const tag = `[${c.type}]`.padEnd(10);
      let detail = '';
      if (c.type === 'RENAMED') detail = ` (${c.oldValue} ➔ ${c.newValue})`;
      else if (c.type === 'MOVED') detail = ` (Parent: ${c.oldValue} ➔ ${c.newValue})`;
      lines.push(` ${tag} ${c.label}${detail}`);
    }
    lines.push('');
  }

  if (impactReport.items.length > 0) {
    lines.push('--- DOWNSTREAM BLAST RADIUS IMPACT ---');
    for (const item of impactReport.items) {
      const breaking = item.breaking ? '[BREAKING] ' : '';
      lines.push(` [${item.severity}] ${breaking}${item.target} :: ${item.title}`);
      lines.push(`   └─ Action: ${item.recommendedAction}`);
    }
    lines.push('');
  }

  lines.push('--- VALIDATION HEALTH DELTA ---');
  lines.push(` Issues Resolved:    ${validationDelta.resolvedIssues.length}`);
  lines.push(` Issues Introduced:  ${validationDelta.introducedIssues.length}`);
  lines.push(` Net Health Delta:   ${validationDelta.netHealthScore >= 0 ? '+' : ''}${validationDelta.netHealthScore}`);
  lines.push('======================================================================');

  return lines.join('\n');
}

