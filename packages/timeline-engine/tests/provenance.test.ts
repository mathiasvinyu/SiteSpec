import { describe, it, expect } from 'vitest';
import { DecisionProvenanceService } from '../src/provenance-service.js';

describe('DecisionProvenanceService (US3)', () => {
  it('traces full provenance bundle for an element path', async () => {
    const mockStore = {
      async getAuditTrail() {
        return [
          {
            id: 'audit-1',
            elementPath: '/routes/careers',
            targetVersion: '1.2.0',
            action: 'APPLY_PROPOSAL'
          }
        ];
      },
      async getComments() {
        return [
          {
            id: 'comment-1',
            elementPath: '/routes/careers',
            authorName: 'Sam Reviewer',
            type: 'Comment',
            content: 'Verify SEO meta tags',
            status: 'Resolved',
            createdAt: '2026-10-31T12:00:00Z'
          }
        ];
      },
      async getProposals() {
        return [
          {
            id: 'prop-careers',
            userPrompt: 'Add careers page and recruitment FAQ',
            proposedOperations: [
              {
                payload: { path: '/routes/careers' },
                action: 'add_route',
                rationale: 'Hiring expansion'
              }
            ]
          }
        ];
      },
      async getReviewCycles() {
        return [
          {
            id: 'cycle-1',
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
        ];
      }
    };

    const service = new DecisionProvenanceService(mockStore);
    const prov = await service.getProvenanceForElement('/routes/careers');

    expect(prov).not.toBeNull();
    expect(prov?.elementPath).toBe('/routes/careers');
    expect(prov?.originatingPrompt).toBe('Add careers page and recruitment FAQ');
    expect(prov?.changeRationale).toBe('Hiring expansion');
    expect(prov?.relatedComments).toHaveLength(1);
    expect(prov?.approvedGate?.approvedBy).toBe('Pat Approver');
  });
});

