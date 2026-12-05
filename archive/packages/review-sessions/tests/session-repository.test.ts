import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import { FileSessionStore } from '../src/repository/session-store.js';
import { ReviewSession } from '../src/models/session.js';

describe('FileSessionStore', () => {
  const testDir = '.sitespec/test-sessions';
  let store: FileSessionStore;

  beforeEach(async () => {
    store = new FileSessionStore(testDir);
  });

  afterEach(async () => {
    try {
      await fs.rm(path.resolve(process.cwd(), testDir), { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  });

  it('saves and retrieves a session', async () => {
    const session: ReviewSession = {
      sessionId: 'session-test-01',
      title: 'Test Session',
      status: 'created',
      target: {
        targetType: 'sitespec',
        targetId: 'site-001',
        title: 'Site Spec Main'
      },
      hostUserId: 'host-1',
      hostDisplayName: 'Host User',
      participantIds: ['host-1'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await store.save(session);
    const retrieved = await store.findById('session-test-01');

    expect(retrieved).not.toBeNull();
    expect(retrieved?.title).toBe('Test Session');
    expect(retrieved?.target.targetId).toBe('site-001');
  });

  it('filters sessions by target and status', async () => {
    const s1: ReviewSession = {
      sessionId: 's1',
      title: 'Active Spec',
      status: 'active',
      target: { targetType: 'sitespec', targetId: 'site-a', title: 'Site A' },
      hostUserId: 'u1',
      hostDisplayName: 'User 1',
      participantIds: ['u1'],
      createdAt: '2026-11-03T10:00:00.000Z',
      updatedAt: '2026-11-03T10:00:00.000Z'
    };

    const s2: ReviewSession = {
      sessionId: 's2',
      title: 'Completed Spec',
      status: 'completed',
      target: { targetType: 'sitespec', targetId: 'site-b', title: 'Site B' },
      hostUserId: 'u2',
      hostDisplayName: 'User 2',
      participantIds: ['u2'],
      createdAt: '2026-11-03T11:00:00.000Z',
      updatedAt: '2026-11-03T11:00:00.000Z'
    };

    await store.save(s1);
    await store.save(s2);

    const activeSessions = await store.list({ status: 'active' });
    expect(activeSessions).toHaveLength(1);
    expect(activeSessions[0].sessionId).toBe('s1');

    const siteBSessions = await store.list({ targetId: 'site-b' });
    expect(siteBSessions).toHaveLength(1);
    expect(siteBSessions[0].sessionId).toBe('s2');
  });
});

