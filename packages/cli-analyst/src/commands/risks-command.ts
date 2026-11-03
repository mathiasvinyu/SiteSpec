import { RiskAssessmentAnalyzer } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleRisksCommand(_args: string[], projectRoot: string = process.cwd()): Promise<string> {
  const analyzer = new RiskAssessmentAnalyzer();
  const report = await analyzer.analyze(projectRoot);
  return TerminalFormatter.formatRiskAssessment(report);
}

