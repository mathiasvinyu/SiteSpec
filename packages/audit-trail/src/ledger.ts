import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { AuditEntry, AuditEntrySchema } from '@sitespec/governance-model';

export class AuditLedger {
  private ledgerPath: string;

  constructor(customLedgerPath?: string) {
    this.ledgerPath = customLedgerPath || path.resolve(process.cwd(), '.sitespec', 'governance', 'audit-trail.jsonl');
    const dir = path.dirname(this.ledgerPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private calculateHash(data: string, previousHash: string): string {
    return crypto.createHash('sha256').update(`${previousHash}|${data}`).digest('hex');
  }

  async append(
    entryData: Omit<AuditEntry, 'id' | 'index' | 'timestamp' | 'previousHash' | 'entryHash'>
  ): Promise<AuditEntry> {
    const entries = await this.readAll();
    const lastEntry = entries[entries.length - 1];

    const previousHash = lastEntry ? lastEntry.entryHash : 'genesis';
    const index = entries.length;
    const now = new Date().toISOString();
    const id = `audit_${index}_${Date.now()}`;

    const rawPayload = JSON.stringify({
      id,
      index,
      timestamp: now,
      previousHash,
      ...entryData
    });

    const entryHash = this.calculateHash(rawPayload, previousHash);

    const fullEntry: AuditEntry = {
      ...entryData,
      id,
      index,
      timestamp: now,
      previousHash,
      entryHash
    };

    const validated = AuditEntrySchema.parse(fullEntry);
    await fs.promises.appendFile(this.ledgerPath, `${JSON.stringify(validated)}\n`, 'utf-8');
    return validated;
  }

  async readAll(): Promise<AuditEntry[]> {
    if (!fs.existsSync(this.ledgerPath)) {
      return [];
    }
    const content = await fs.promises.readFile(this.ledgerPath, 'utf-8');
    const lines = content.split('\n').filter((l) => l.trim().length > 0);
    return lines.map((l) => AuditEntrySchema.parse(JSON.parse(l)));
  }

  async verifyIntegrity(): Promise<{ valid: boolean; corruptedIndices: number[] }> {
    const entries = await this.readAll();
    const corruptedIndices: number[] = [];

    let expectedPrevHash = 'genesis';
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (entry.previousHash !== expectedPrevHash) {
        corruptedIndices.push(i);
      }
      expectedPrevHash = entry.entryHash;
    }

    return {
      valid: corruptedIndices.length === 0,
      corruptedIndices
    };
  }
}

