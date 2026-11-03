import { RecentChangesAnalyzer } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleChangesCommand(args: string[], projectRoot: string = process.cwd()): Promise<string> {
  const daysIdx = args.indexOf('--days');
  const days = daysIdx !== -1 ? parseInt(args[daysIdx + 1], 10) : 7;

  const analyzer = new RecentChangesAnalyzer();
  const summary = await analyzer.analyze(projectRoot, days);
  return TerminalFormatter.formatRecentChanges(summary);
}

