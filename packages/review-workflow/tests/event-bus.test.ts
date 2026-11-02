import { describe, it, expect } from 'vitest';
import { GovernanceEventBus } from '../src/event-bus.js';
import {
  GovernanceEventType,
  TargetType
} from '@sitespec/governance-model';

describe('GovernanceEventBus (US7)', () => {
  it('publishes and delivers events to subscribers', async () => {
    const bus = new GovernanceEventBus();
    const received: string[] = [];

    bus.subscribe(GovernanceEventType.APPROVAL_GRANTED, (event) => {
      received.push(event.message);
    });

    await bus.publish({
      id: 'event-1',
      eventType: GovernanceEventType.APPROVAL_GRANTED,
      timestamp: new Date().toISOString(),
      actorId: 'appr-1',
      actorName: 'Pat Approver',
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      recipientIds: ['author-1'],
      message: 'Architecture Blueprint approved.'
    });

    expect(received).toHaveLength(1);
    expect(received[0]).toBe('Architecture Blueprint approved.');
  });
});

