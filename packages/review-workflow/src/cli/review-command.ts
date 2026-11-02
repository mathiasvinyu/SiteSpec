import { ReviewWorkflowEngine } from '../workflow-engine.js';
import { TargetType } from '@sitespec/governance-model';

export async function handleReviewCli(args: string[]): Promise<string> {
  const subcommand = args[0];
  const engine = new ReviewWorkflowEngine();

  if (subcommand === 'create') {
    // Basic argument parser
    const targetIdx = args.indexOf('--target');
    const idIdx = args.indexOf('--id');
    const titleIdx = args.indexOf('--title');

    const targetType = (targetIdx !== -1 ? args[targetIdx + 1] : TargetType.ARCHITECTURE_BLUEPRINT) as TargetType;
    const targetId = idIdx !== -1 ? args[idIdx + 1] : 'blueprint-1';
    const title = titleIdx !== -1 ? args[titleIdx + 1] : 'Specification Review';

    const cycle = await engine.createCycle({
      targetType,
      targetId,
      targetVersion: '1.0.0',
      targetContentHash: 'hash-initial',
      title,
      authorId: 'cli_user',
      authorName: 'CLI User'
    });

    return `Review Cycle created: ${cycle.id}\nTarget: ${cycle.targetType} (${cycle.targetId})\nState: ${cycle.state}`;
  }

  if (subcommand === 'show') {
    const cycleId = args[1];
    if (!cycleId) return 'Error: cycleId required';
    const cycle = await engine.getCycle(cycleId);
    if (!cycle) return `Cycle '${cycleId}' not found.`;
    return JSON.stringify(cycle, null, 2);
  }

  if (subcommand === 'list') {
    const cycles = await engine.listCycles();
    if (cycles.length === 0) return 'No active review cycles.';
    return cycles.map((c) => `[${c.state}] ${c.id}: ${c.title} (${c.targetType})`).join('\n');
  }

  return 'Usage: sitespec review [create|show|list]';
}

