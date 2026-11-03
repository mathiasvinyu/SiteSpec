import { BlockedApprovalAnalyzer } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleBlockedCommand(_args: string[], projectRoot: string = process.cwd()): Promise<string> {
  const analyzer = new BlockedApprovalAnalyzer();
  const report = await analyzer.analyze(projectRoot);
  return TerminalFormatter.formatBlockedApprovals(report);
}

