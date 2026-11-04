import * as fs from 'fs';
import * as path from 'path';
import { ValidationDashboardSummary } from '../types.js';

export class DashboardReporter {
  public static formatCliReport(summary: ValidationDashboardSummary): string {
    const lines: string[] = [];

    lines.push('================================================================================');
    lines.push('                   PROJECT VALIDATION DASHBOARD v1');
    lines.push('================================================================================');
    lines.push(`Program: ${summary.programId} | Generated: ${summary.generatedAt}`);
    lines.push(`Projects Tested: ${summary.totalProjects} | Pass Rate: ${summary.passRatePercentage}% (${summary.passedCount}/${summary.totalProjects}) | Avg Score: ${summary.averageOverallScore}/100`);
    lines.push('--------------------------------------------------------------------------------');
    lines.push('DIMENSIONAL SCORECARD AVERAGES:');
    lines.push(`  - Planning Quality:       ${summary.averageDimensionalScores.planningQuality}/100`);
    lines.push(`  - SiteSpec Quality:       ${summary.averageDimensionalScores.siteSpecQuality}/100`);
    lines.push(`  - Generated Site Quality: ${summary.averageDimensionalScores.generatedSiteQuality}/100`);
    lines.push(`  - Accelerator Quality:    ${summary.averageDimensionalScores.acceleratorQuality}/100`);
    lines.push(`  - AI Refinement Quality:  ${summary.averageDimensionalScores.aiRefinementQuality}/100`);
    lines.push('--------------------------------------------------------------------------------');
    lines.push('PROJECT MATRIX SCORES:');
    lines.push('ID                    | Industry                   | Overall | Status');
    lines.push('--------------------------------------------------------------------------------');

    summary.projectScorecards.forEach(sc => {
      const idPad = sc.projectId.padEnd(21);
      const overall = `${sc.overallScore}/100`.padEnd(7);
      const status = sc.passed ? 'PASS' : 'FAIL';
      lines.push(`${idPad} | ${(sc.projectId.replace(/-/g, ' ')).padEnd(26)} | ${overall} | ${status}`);
    });

    lines.push('--------------------------------------------------------------------------------');
    lines.push('SYSTEMIC DISCOVERIES & PLATFORM GAPS:');
    for (const [cat, items] of Object.entries(summary.findingsByCategory)) {
      lines.push(`\n[${cat.toUpperCase()}] (${items.length} findings):`);
      items.forEach(f => {
        lines.push(`  • [${f.severity.toUpperCase()}] ${f.title}`);
        lines.push(`    Evidence: ${f.evidence}`);
        lines.push(`    Action:   ${f.recommendedAction}`);
      });
    }

    lines.push('--------------------------------------------------------------------------------');
    lines.push('STRATEGIC PLATFORM RECOMMENDATIONS:');
    summary.strategicRecommendations.forEach((rec, idx) => {
      lines.push(`  ${idx + 1}. ${rec}`);
    });
    lines.push('================================================================================');

    return lines.join('\n');
  }

  public static exportSummaryJson(summary: ValidationDashboardSummary, filePath: string): void {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(summary, null, 2), 'utf-8');
  }
}
