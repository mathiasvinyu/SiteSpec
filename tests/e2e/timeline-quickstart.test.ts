import { describe, it, expect } from 'vitest';
import {
  TimelineAggregator,
  DecisionProvenanceService,
  MilestoneComparator,
  SnapshotReconstructor,
  TimelineMilestoneCategory,
  MilestoneActorType
} from '@sitespec/timeline-engine';
import {
  renderTimelineViewer,
  formatMilestoneList,
  formatMilestoneInspection,
  formatDecisionProvenance
} from '@sitespec/timeline-visualizer';

describe('Specification Timeline Explorer E2E Walkthrough (US1-US5)', () => {
  it('aggregates multi-source events, reconstructs snapshots, traces provenance, and renders HTML view', async () => {
    // 1. Ingest multi-source records
    const rawData = {
      versions: [
        {
          versionId: '1.0.0',
          timestamp: '2026-10-28T09:00:00Z',
          author: 'Alex Author',
          summary: 'Initial baseline specification',
          contentHash: 'hash-v1'
        },
        {
          versionId: '1.1.0',
          timestamp: '2026-10-31T18:00:00Z',
          author: 'Alex Author',
          summary: 'Applied Careers proposal',
          contentHash: 'hash-v2'
        }
      ],
      proposals: [
        {
          id: 'prop-careers-1',
          userPrompt: 'Add careers page and recruitment FAQ',
          timestamp: '2026-10-29T10:00:00Z',
          author: 'AI Refinement Assistant',
          proposedOperations: [
            {
              action: 'add_page',
              payload: { path: '/pages/careers' },
              rationale: 'Hiring recruitment initiative'
            }
          ]
        }
      ],
      reviewCycles: [
        {
          id: 'cycle-careers-1',
          targetType: 'Architecture Blueprint',
          targetId: 'arch-1',
          targetVersion: '1.1.0',
          targetContentHash: 'hash-v2',
          state: 'Approved',
          title: 'Careers Architecture Review',
          authorId: 'author-1',
          authorName: 'Alex Author',
          createdAt: '2026-10-30T10:00:00Z',
          updatedAt: '2026-10-31T16:00:00Z',
          completedAt: '2026-10-31T16:00:00Z',
          gates: [
            {
              name: 'Architecture Gate',
              strategy: 'Single Approval',
              decisions: [
                {
                  actorName: 'Pat Approver',
                  decision: 'Approve',
                  timestamp: '2026-10-31T16:00:00Z',
                  rationale: 'Architecture approved'
                }
              ]
            }
          ]
        }
      ],
      auditRecords: [
        {
          id: 'audit-cr-1',
          index: 0,
          timestamp: '2026-10-30T14:00:00Z',
          actorId: 'rev-1',
          actorName: 'Sam Reviewer',
          actorRole: 'Reviewer',
          action: 'REQUEST_CHANGES',
          targetType: 'Architecture Blueprint',
          targetId: 'arch-1',
          targetVersion: '1.1.0',
          elementPath: '/pages/careers',
          rationale: 'Add salary transparency disclosures',
          previousHash: 'genesis',
          entryHash: 'h_audit_1'
        }
      ]
    };

    // 2. Aggregate timeline milestones (US1)
    const timeline = TimelineAggregator.aggregate(rawData);
    expect(timeline.length).toBeGreaterThanOrEqual(5);

    // Verify formatted list output
    const listOutput = formatMilestoneList(timeline);
    expect(listOutput).toContain('=== Project Specification Timeline ===');
    expect(listOutput).toContain('ms_ver_1.0.0');
    expect(listOutput).toContain('ms_prop_prop-careers-1');

    // 3. Point-in-time snapshot reconstruction (US2)
    const mockVersionStore = {
      async getVersionSnapshot(v: string) {
        if (v === '1.0.0') return { pages: ['/home', '/about'] };
        if (v === '1.1.0') return { pages: ['/home', '/about', '/careers'] };
        return null;
      }
    };
    const reconstructor = new SnapshotReconstructor(mockVersionStore);
    const snapV1 = await reconstructor.reconstructSnapshot(timeline[0]);
    expect((snapV1 as any).pages).toEqual(['/home', '/about']);

    // 4. Decision provenance deep-dive (US3)
    const provService = new DecisionProvenanceService({
      async getAuditTrail() {
        return rawData.auditRecords;
      },
      async getComments() {
        return [];
      },
      async getProposals() {
        return rawData.proposals;
      },
      async getReviewCycles() {
        return rawData.reviewCycles;
      }
    });

    const provenance = await provService.getProvenanceForElement('/pages/careers');
    expect(provenance).not.toBeNull();
    expect(provenance?.originatingPrompt).toBe('Add careers page and recruitment FAQ');
    expect(provenance?.approvedGate?.approvedBy).toBe('Pat Approver');

    const provOutput = formatDecisionProvenance(provenance!);
    expect(provOutput).toContain('=== Decision Intelligence Provenance ===');
    expect(provOutput).toContain('Pat Approver');

    // 5. Multi-milestone comparison (US4)
    const comparator = new MilestoneComparator(reconstructor);
    const comparison = await comparator.compareMilestones(timeline[0], timeline[timeline.length - 1]);
    expect(comparison.summary.totalModifications).toBe(1);

    // 6. Interactive HTML visualizer rendering (US5)
    const html = renderTimelineViewer({ timeline });
    expect(html).toContain('Project Specification Timeline');
    expect(html).toContain('timeline-track');
    expect(html).toContain('Careers Architecture Review');
  });
});

