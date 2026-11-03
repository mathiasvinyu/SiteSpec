import { ProjectAnalystService } from '@sitespec/project-analyst-core';
import { TerminalFormatter } from '../formatters/terminal-formatter.js';

export async function handleAskCommand(question: string, projectRoot: string = process.cwd()): Promise<void> {
  const service = new ProjectAnalystService();
  const response = await service.ask({
    id: `q_${Date.now()}`,
    question,
    submittedAt: new Date().toISOString()
  }, projectRoot);

  const formatted = TerminalFormatter.formatAnalystResponse(response);
  console.log(formatted);
}

