import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import type { ChangeProposal } from '@sitespec/change-planner';

export interface RefinementAuditRecord {
  id: string;
  proposalId: string;
  sourceRequest: string;
  baselineRevisionId: string;
  resultingRevisionId: string;
  appliedOperationsCount: number;
  reviewer: string;
  appliedAt: string;
  lineageHash: string;
}

export class AuditLineageTracker {
  private auditLogPath: string;

  constructor(auditLogPath: string = '.sitespec/audit-log.jsonl') {
    this.auditLogPath = auditLogPath;
  }

  private ensureDir(): void {
    const dir = path.dirname(this.auditLogPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  recordApplication(
    proposal: ChangeProposal,
    resultingRevisionId: string,
    reviewer: string
  ): RefinementAuditRecord {
    this.ensureDir();

    const recordId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const appliedAt = new Date().toISOString();

    const lineagePayload = JSON.stringify({
      recordId,
      proposalId: proposal.id,
      prompt: proposal.sourceRequest,
      intent: proposal.intent,
      operations: proposal.proposedOperations,
      baselineRevisionId: proposal.baselineRevisionId,
      resultingRevisionId,
      reviewer,
      appliedAt
    });

    const lineageHash = crypto.createHash('sha256').update(lineagePayload).digest('hex');

    const record: RefinementAuditRecord = {
      id: recordId,
      proposalId: proposal.id,
      sourceRequest: proposal.sourceRequest,
      baselineRevisionId: proposal.baselineRevisionId,
      resultingRevisionId,
      appliedOperationsCount: proposal.proposedOperations.length,
      reviewer,
      appliedAt,
      lineageHash
    };

    fs.appendFileSync(this.auditLogPath, JSON.stringify(record) + '\n', 'utf-8');
    return record;
  }

  getAuditRecords(): RefinementAuditRecord[] {
    if (!fs.existsSync(this.auditLogPath)) {
      return [];
    }
    const lines = fs.readFileSync(this.auditLogPath, 'utf-8').split('\n').filter(Boolean);
    return lines.map(line => JSON.parse(line));
  }
}

