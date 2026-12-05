import { describe, it, expect, beforeEach } from 'vitest';
import { AuditLedger } from '../src/ledger.js';
import {
  TargetType,
  ReviewerRole
} from '@sitespec/governance-model';
import * as path from 'path';
import * as fs from 'fs';

describe('Audit Ledger & Hash Chaining (US6)', () => {
  const testFile = path.resolve(process.cwd(), '.sitespec', 'test-audit-us6.jsonl');
  let ledger: AuditLedger;

  beforeEach(() => {
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
    ledger = new AuditLedger(testFile);
  });

  it('records actions and verifies immutable hash chain', async () => {
    const e1 = await ledger.append({
      actorId: 'user-1',
      actorName: 'Alice',
      actorRole: ReviewerRole.AUTHOR,
      action: 'SUBMIT_FOR_REVIEW',
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0'
    });

    const e2 = await ledger.append({
      actorId: 'user-2',
      actorName: 'Bob',
      actorRole: ReviewerRole.APPROVER,
      action: 'APPROVE_GATE',
      targetType: TargetType.ARCHITECTURE_BLUEPRINT,
      targetId: 'arch-1',
      targetVersion: '1.0.0',
      rationale: 'Looks solid'
    });

    expect(e1.previousHash).toBe('genesis');
    expect(e2.previousHash).toBe(e1.entryHash);

    const check = await ledger.verifyIntegrity();
    expect(check.valid).toBe(true);
  });
});

