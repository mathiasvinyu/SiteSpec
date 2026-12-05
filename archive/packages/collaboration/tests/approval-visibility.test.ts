import { describe, it, expect, beforeEach } from 'vitest';
import { ApprovalVisibilityService } from '../src/services/approval-visibility-service.js';

describe('ApprovalVisibilityService & Governance Guards', () => {
  let service: ApprovalVisibilityService;

  beforeEach(() => {
    service = new ApprovalVisibilityService();
  });

  it('rejects unauthorized voting attempts from Reviewer or Observer', async () => {
    service.initProjection('s-gov-1', 'prop-1', 1, ['app-1']);

    await expect(
      service.recordVote({
        sessionId: 's-gov-1',
        userId: 'rev-1',
        displayName: 'Bob (Reviewer)',
        role: 'Reviewer',
        decision: 'approved'
      })
    ).rejects.toThrow(/Unauthorized/);
  });

  it('updates approval projection to approved when Approver votes', async () => {
    service.initProjection('s-gov-1', 'prop-1', 1, ['app-1']);

    const projection = await service.recordVote({
      sessionId: 's-gov-1',
      userId: 'app-1',
      displayName: 'Carol (Approver)',
      role: 'Approver',
      decision: 'approved',
      notes: 'LGTM'
    });

    expect(projection.overallStatus).toBe('approved');
    expect(projection.votes[0].decision).toBe('approved');
    expect(projection.pendingApprovers).toHaveLength(0);
  });
});

