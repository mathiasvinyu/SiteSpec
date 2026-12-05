import { describe, it, expect, beforeEach } from 'vitest';
import { PresenceService } from '../src/services/presence-service.js';
import { SessionRecoveryService } from '../src/services/recovery-service.js';

describe('PresenceService & Recovery', () => {
  let presenceService: PresenceService;

  beforeEach(() => {
    presenceService = new PresenceService();
  });

  it('records presence and categorizes by role (reviewers, approvers)', async () => {
    await presenceService.recordPresence({
      sessionId: 'sess-pres-1',
      userId: 'rev-1',
      displayName: 'Alice (Reviewer)',
      role: 'Reviewer'
    });

    await presenceService.recordPresence({
      sessionId: 'sess-pres-1',
      userId: 'app-1',
      displayName: 'Bob (Approver)',
      role: 'Approver'
    });

    expect(presenceService.getReviewers('sess-pres-1')).toHaveLength(1);
    expect(presenceService.getApprovers('sess-pres-1')).toHaveLength(1);
  });

  it('updates participant focus target', async () => {
    await presenceService.recordPresence({
      sessionId: 'sess-pres-1',
      userId: 'rev-1',
      displayName: 'Alice',
      role: 'Reviewer'
    });

    const updated = await presenceService.updateFocus(
      'sess-pres-1',
      'rev-1',
      'entity',
      'entities/Customer'
    );

    expect(updated?.focus?.targetKey).toBe('entities/Customer');
  });

  it('supports reconnection and recovery snapshot', async () => {
    const recovery = new SessionRecoveryService(presenceService);
    const snapshot = await recovery.reconnect(
      'sess-pres-1',
      'rev-2',
      'Carol',
      'Reviewer'
    );

    expect(snapshot.sessionId).toBe('sess-pres-1');
    expect(snapshot.recoveredParticipant.userId).toBe('rev-2');
    expect(snapshot.activeParticipants.length).toBeGreaterThanOrEqual(1);
  });
});

