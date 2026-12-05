import { describe, it, expect, beforeEach } from 'vitest';
import { RealtimeEventBus, RealtimeEvent } from '../src/bus/event-bus.js';

describe('RealtimeEventBus', () => {
  let bus: RealtimeEventBus;

  beforeEach(() => {
    bus = RealtimeEventBus.getInstance();
    bus.resetAll();
  });

  it('publishes events with monotonic sequence numbers per session', async () => {
    const s1 = 'session-alpha';
    const s2 = 'session-beta';

    const evt1 = await bus.publish({
      sessionId: s1,
      type: 'session_created',
      actorId: 'user-1',
      actorName: 'Alice',
      payload: { msg: 'first' }
    });

    const evt2 = await bus.publish({
      sessionId: s1,
      type: 'comment_added',
      actorId: 'user-2',
      actorName: 'Bob',
      payload: { msg: 'second' }
    });

    const evt3 = await bus.publish({
      sessionId: s2,
      type: 'session_created',
      actorId: 'user-3',
      actorName: 'Carol',
      payload: { msg: 's2 first' }
    });

    expect(evt1.seq).toBe(1);
    expect(evt2.seq).toBe(2);
    expect(evt3.seq).toBe(1); // Distinct session sequence
  });

  it('delivers events to subscribers and supports unsubscription', async () => {
    const received: RealtimeEvent[] = [];
    const unsubscribe = bus.subscribe('session-x', (evt) => {
      received.push(evt);
    });

    await bus.publish({
      sessionId: 'session-x',
      type: 'session_joined',
      actorId: 'u1',
      actorName: 'User 1',
      payload: {}
    });

    expect(received).toHaveLength(1);

    unsubscribe();

    await bus.publish({
      sessionId: 'session-x',
      type: 'session_left',
      actorId: 'u1',
      actorName: 'User 1',
      payload: {}
    });

    expect(received).toHaveLength(1);
  });
});

