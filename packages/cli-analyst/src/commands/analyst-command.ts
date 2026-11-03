import { handleAskCommand } from './ask-command.js';
import { handleChangesCommand } from './changes-command.js';
import { handleObjectivesCommand } from './objectives-command.js';
import { handleBlockedCommand } from './blocked-command.js';
import { handleUnusedCommand } from './unused-command.js';
import { handleRisksCommand } from './risks-command.js';

export async function handleAnalystCli(args: string[]): Promise<string> {
  const subcommand = args[0] || 'help';

  if (subcommand === 'ask') {
    const question = args.slice(1).join(' ').trim();
    if (!question) {
      return 'Error: Please provide a question to ask. Example: sitespec analyst ask "Why is this project structured this way?"';
    }
    await handleAskCommand(question);
    return '';
  }

  if (subcommand === 'changes') {
    return handleChangesCommand(args.slice(1));
  }

  if (subcommand === 'objectives') {
    return handleObjectivesCommand(args.slice(1));
  }

  if (subcommand === 'blocked') {
    return handleBlockedCommand(args.slice(1));
  }

  if (subcommand === 'unused') {
    return handleUnusedCommand(args.slice(1));
  }

  if (subcommand === 'risks') {
    return handleRisksCommand(args.slice(1));
  }

  return `Usage:
  sitespec analyst ask "<question>"
  sitespec analyst changes [--days <num>]
  sitespec analyst objectives
  sitespec analyst blocked
  sitespec analyst unused
  sitespec analyst risks
`;
}
