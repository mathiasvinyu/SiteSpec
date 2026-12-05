import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import { AuditLedger } from '@sitespec/audit-trail';
import {
  AuditCollaborationAdapter,
  TimelineCollaborationBridge
} from '../src/integrations/audit-collaboration-adapter.js';

describe('AuditCollaborationAdapter & TimelineBridge', () => {
  const testLedgerPath = path.resolve(process.cwd(), '.sitespec/test-audit/audit.jsonl');
  let ledger: AuditLedger;
  let adapter: AuditCollaborationAdapter;

  beforeEach(() => {
    ledger = new AuditLedger(testLedgerPath);
    adapter = new AuditCollaborationAdapter(ledger);
  });

  afterEach(async () => {
    try {
      await fs.rm(path.dirname(testLedgerPath), { recursive: true, force: true });
    } catch {
      // ignore
    }
  });

  it('records collaboration events into immutable hash-chained audit ledger', async () => {
    const entry = await adapter.recordCollaborationEvent({
      eventId: 'evt-1',
      sessionId: 'sess-audit-1',
      seq: 1,
      type: 'session_created',
      actorId: 'u1',
      actorName: 'Alice',
      timestamp: new Date().toISOString(),
      payload: { note: 'Review initialized' }
    });

    expect(entry.entryHash).toBeDefined();
    expect(entry.action).toBe('COLLABORATION_SESSION_CREATED');
    expect(entry.targetId).toBe('sess-audit-1');

    const milestone = TimelineCollaborationBridge.createMilestoneRecord(
      'sess-audit-1',
      'Storefront Arch',
      'active',
      'Alice'
    );
    expect(milestone.title).toContain('Storefront Arch (active)');
  });
});

