import { UnusedEntityAnalyzer } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleUnusedCommand(_args: string[], projectRoot: string = process.cwd()): Promise<string> {
  const analyzer = new UnusedEntityAnalyzer();
  const report = await analyzer.analyze(projectRoot);
  return TerminalFormatter.formatUnusedEntities(report);
}

