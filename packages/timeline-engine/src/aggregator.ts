import {
  TimelineMilestone,
  TimelineFilter
} from './schemas.js';
import {
  TimelineMilestoneCategory,
  MilestoneActorType
} from './enums.js';
import {
  RawAuditRecord,
  RawCycleRecord,
  RawProposalRecord,
  RawVersionRecord
} from './collectors/types.js';

export interface AggregatorSourceData {
  auditRecords?: RawAuditRecord[];
  reviewCycles?: RawCycleRecord[];
  proposals?: RawProposalRecord[];
  versions?: RawVersionRecord[];
}

export class TimelineAggregator {
  static aggregate(data: AggregatorSourceData): TimelineMilestone[] {
    const milestones: TimelineMilestone[] = [];
    let seq = 0;

    // 1. Process Version commits
    for (const v of data.versions || []) {
      milestones.push({
        id: `ms_ver_${v.versionId}`,
        sequenceIndex: seq++,
        timestamp: v.timestamp,
        category: TimelineMilestoneCategory.REVISION_COMMITTED,
        title: `SiteSpec ${v.versionId} Committed`,
        summary: v.summary || `Version ${v.versionId} committed to repository`,
        actorId: v.author,
        actorName: v.author,
        actorRole: 'Committer',
        actorType: MilestoneActorType.HUMAN,
        targetType: 'SiteSpec',
        targetId: 'sitespec',
        targetVersion: v.versionId,
        contentHash: v.contentHash,
        snapshotAvailable: true,
        snapshotRef: v.versionId,
        tags: ['version', 'snapshot']
      });
    }

    // 2. Process Change Proposals
    for (const p of data.proposals || []) {
      const prompt = p.userPrompt || (p as any).sourceRequest || 'Refinement proposal';
      milestones.push({
        id: `ms_prop_${p.id}`,
        sequenceIndex: seq++,
        timestamp: p.timestamp || (p as any).createdAt || new Date().toISOString(),
        category: TimelineMilestoneCategory.PROPOSAL,
        title: `AI Proposal: ${prompt.substring(0, 45)}`,
        summary: prompt,
        actorId: p.author || 'ai_assistant',
        actorName: p.author || 'AI Refinement Assistant',
        actorRole: 'Advisor',
        actorType: MilestoneActorType.AI_ASSISTANT,
        targetType: 'Change Proposal',
        targetId: p.id,
        targetVersion: 'proposal-v1',
        contentHash: `hash_${p.id}`,
        snapshotAvailable: false,
        relatedProposalId: p.id,
        tags: ['ai-refinement', 'proposal']
      });
    }

    // 3. Process Review Cycles
    for (const c of data.reviewCycles || []) {
      // Cycle created
      milestones.push({
        id: `ms_cycle_start_${c.id}`,
        sequenceIndex: seq++,
        timestamp: c.createdAt,
        category: TimelineMilestoneCategory.REVIEW,
        title: `Review Started: ${c.title}`,
        summary: `Review cycle initiated for ${c.targetType}`,
        actorId: c.authorId,
        actorName: c.authorName,
        actorRole: 'Author',
        actorType: MilestoneActorType.HUMAN,
        targetType: c.targetType,
        targetId: c.targetId,
        targetVersion: c.targetVersion,
        contentHash: c.targetContentHash,
        snapshotAvailable: false,
        relatedCycleId: c.id,
        tags: ['review', 'lifecycle']
      });

      // If approved
      if (c.state === 'Approved' && c.completedAt) {
        milestones.push({
          id: `ms_cycle_approved_${c.id}`,
          sequenceIndex: seq++,
          timestamp: c.completedAt,
          category: TimelineMilestoneCategory.APPROVAL,
          title: `Review Approved: ${c.title}`,
          summary: `Governance gates satisfied for ${c.targetType}`,
          actorId: 'governance',
          actorName: 'Approval Engine',
          actorRole: 'Approver',
          actorType: MilestoneActorType.SYSTEM_PIPELINE,
          targetType: c.targetType,
          targetId: c.targetId,
          targetVersion: c.targetVersion,
          contentHash: c.targetContentHash,
          snapshotAvailable: false,
          relatedCycleId: c.id,
          tags: ['approval', 'governance']
        });
      }
    }

    // 4. Process Audit Records for granular traceability
    for (const a of data.auditRecords || []) {
      if (a.action === 'REQUEST_CHANGES') {
        milestones.push({
          id: `ms_audit_${a.id}`,
          sequenceIndex: seq++,
          timestamp: a.timestamp,
          category: TimelineMilestoneCategory.REVISION_REQUIRED,
          title: `Changes Requested on ${a.targetType}`,
          summary: a.rationale || 'Reviewer requested modifications',
          actorId: a.actorId,
          actorName: a.actorName,
          actorRole: a.actorRole,
          actorType: MilestoneActorType.HUMAN,
          targetType: a.targetType,
          targetId: a.targetId,
          targetVersion: a.targetVersion,
          contentHash: a.entryHash,
          snapshotAvailable: false,
          auditEntryId: a.id,
          tags: ['change-request', 'review']
        });
      }
    }

    // Sort strictly by timestamp ascending
    milestones.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Re-index sequence cleanly
    return milestones.map((m, idx) => ({ ...m, sequenceIndex: idx }));
  }

  static filter(milestones: TimelineMilestone[], filter?: TimelineFilter): TimelineMilestone[] {
    if (!filter) return milestones;

    return milestones.filter((m) => {
      if (filter.categories && filter.categories.length > 0) {
        if (!filter.categories.includes(m.category)) return false;
      }
      if (filter.actors && filter.actors.length > 0) {
        if (!filter.actors.includes(m.actorName) && !filter.actors.includes(m.actorId)) return false;
      }
      if (filter.targetTypes && filter.targetTypes.length > 0) {
        if (!filter.targetTypes.includes(m.targetType)) return false;
      }
      if (filter.dateFrom) {
        if (new Date(m.timestamp) < new Date(filter.dateFrom)) return false;
      }
      if (filter.dateTo) {
        if (new Date(m.timestamp) > new Date(filter.dateTo)) return false;
      }
      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        const matches =
          m.title.toLowerCase().includes(term) ||
          m.summary.toLowerCase().includes(term) ||
          m.actorName.toLowerCase().includes(term);
        if (!matches) return false;
      }
      return true;
    });
  }
}
