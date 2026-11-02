import {
  TimelineAggregator,
  DecisionProvenanceService,
  MilestoneComparator,
  SnapshotReconstructor
} from '@sitespec/timeline-engine';
import {
  formatMilestoneList,
  formatMilestoneInspection,
  formatDecisionProvenance
} from './cli/timeline-formatter.js';
import * as fs from 'fs';
import * as path from 'path';

export * from './renderers/timeline-view.js';
export * from './cli/timeline-formatter.js';

export async function handleTimelineCli(args: string[]): Promise<string> {
  const subcommand = args[0] || 'list';

  // Load project stores
  const baseGovernance = path.resolve(process.cwd(), '.sitespec', 'governance');
  const auditPath = path.join(baseGovernance, 'audit-trail.jsonl');
  const cyclesPath = path.join(baseGovernance, 'cycles');
  const commentsPath = path.join(baseGovernance, 'comments');
  const proposalsPath = path.resolve(process.cwd(), '.sitespec', 'proposals');

  const auditRecords: any[] = [];
  if (fs.existsSync(auditPath)) {
    const raw = fs.readFileSync(auditPath, 'utf8');
    raw.split('\n').filter((l) => l.trim().length > 0).forEach((l) => auditRecords.push(JSON.parse(l)));
  }

  const reviewCycles: any[] = [];
  if (fs.existsSync(cyclesPath)) {
    for (const f of fs.readdirSync(cyclesPath)) {
      if (f.endsWith('.json')) {
        reviewCycles.push(JSON.parse(fs.readFileSync(path.join(cyclesPath, f), 'utf8')));
      }
    }
  }

  const proposals: any[] = [];
  if (fs.existsSync(proposalsPath)) {
    for (const f of fs.readdirSync(proposalsPath)) {
      if (f.endsWith('.json')) {
        proposals.push(JSON.parse(fs.readFileSync(path.join(proposalsPath, f), 'utf8')));
      }
    }
  }

  const allComments: any[] = [];
  if (fs.existsSync(commentsPath)) {
    for (const f of fs.readdirSync(commentsPath)) {
      if (f.endsWith('.json')) {
        const arr = JSON.parse(fs.readFileSync(path.join(commentsPath, f), 'utf8'));
        if (Array.isArray(arr)) allComments.push(...arr);
      }
    }
  }

  const milestones = TimelineAggregator.aggregate({
    auditRecords,
    reviewCycles,
    proposals,
    versions: []
  });

  if (subcommand === 'list') {
    return formatMilestoneList(milestones);
  }

  if (subcommand === 'inspect') {
    const id = args[1];
    if (!id) return 'Error: milestoneId required';
    const m = milestones.find((x) => x.id === id);
    if (!m) return `Milestone '${id}' not found.`;
    return formatMilestoneInspection(m);
  }

  if (subcommand === 'why') {
    const elementPath = args[1];
    if (!elementPath) return 'Error: elementPath required (e.g. /routes/careers)';

    const provService = new DecisionProvenanceService({
      async getAuditTrail() {
        return auditRecords;
      },
      async getComments() {
        return allComments;
      },
      async getProposals() {
        return proposals;
      },
      async getReviewCycles() {
        return reviewCycles;
      }
    });

    const prov = await provService.getProvenanceForElement(elementPath);
    if (!prov) return `No decision provenance found for element '${elementPath}'.`;
    return formatDecisionProvenance(prov);
  }

  return 'Usage: sitespec timeline [list|inspect <id>|why <elementPath>]';
}

