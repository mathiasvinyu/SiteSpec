import type { SynthesisReport } from '@sitespec/sitespec-assembly';

export function formatSynthesisMarkdownReport(report: SynthesisReport, contentHash?: string | null): string {
  const lines: string[] = [];

  lines.push(`# SiteSpec Synthesis Report: ${report.siteName}`);
  lines.push('');
  lines.push(`- **Status**: \`${report.status.toUpperCase()}\``);
  lines.push(`- **Generated At**: ${report.generatedAt}`);
  if (contentHash) {
    lines.push(`- **Content Hash**: \`${contentHash}\``);
  }
  lines.push('');
  lines.push('## Synthesis Overview');
  lines.push('');
  lines.push('| Metric | Count |');
  lines.push('|---|---|');
  lines.push(`| **Pages** | ${report.pageCount} |`);
  lines.push(`| **Content Entities** | ${report.entityCount} |`);
  lines.push(`| **Design Tokens** | ${report.tokenCount} |`);
  lines.push(`| **Navigation Menus** | ${report.navigationMenuCount} |`);
  lines.push(`| **User Journeys** | ${report.journeyCount} |`);
  lines.push(`| **Validation Errors** | ${report.validationSummary.errors} |`);
  lines.push(`| **Validation Warnings** | ${report.validationSummary.warnings} |`);
  lines.push('');
  lines.push('## Provenance Breakdown');
  lines.push('');
  lines.push('| Section | Source Blueprint | Elements Contributed |');
  lines.push('|---|---|---|');

  for (const [key, val] of Object.entries(report.provenanceSummary || {})) {
    lines.push(`| ${key} | ${val.source} | ${val.count} |`);
  }

  lines.push('');
  if (report.validationSummary.errors === 0) {
    lines.push('> [!NOTE]');
    lines.push('> Specification is valid and ready for stakeholder review and approval.');
  } else {
    lines.push('> [!WARNING]');
    lines.push(`> Specification has ${report.validationSummary.errors} blocking error(s) that must be resolved before approval.`);
  }

  return lines.join('\n');
}

