import { ObjectiveCoverageAnalyzer } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleObjectivesCommand(_args: string[], projectRoot: string = process.cwd()): Promise<string> {
  const analyzer = new ObjectiveCoverageAnalyzer();
  const report = await analyzer.analyze(projectRoot);
  return TerminalFormatter.formatObjectiveCoverage(report);
}

