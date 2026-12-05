import {
  AuditEntry,
  TargetType,
  ReviewerRole
} from '@sitespec/governance-model';
import { AuditLedger } from './ledger.js';

export class AuditService {
  private ledger: AuditLedger;

  constructor(customLedger?: AuditLedger) {
    this.ledger = customLedger || new AuditLedger();
  }

  async recordAction(
    actorId: string,
    actorName: string,
    actorRole: ReviewerRole,
    action: string,
    targetType: TargetType,
    targetId: string,
    targetVersion: string,
    options?: {
      beforeState?: string;
      afterState?: string;
      rationale?: string;
      elementPath?: string;
      metadata?: Record<string, unknown>;
    }
  ): Promise<AuditEntry> {
    return this.ledger.append({
      actorId,
      actorName,
      actorRole,
      action,
      targetType,
      targetId,
      targetVersion,
      beforeState: options?.beforeState,
      afterState: options?.afterState,
      rationale: options?.rationale,
      elementPath: options?.elementPath,
      metadata: options?.metadata
    });
  }

  async getHistoryForTarget(targetType: TargetType, targetId: string): Promise<AuditEntry[]> {
    const all = await this.ledger.readAll();
    return all.filter((e) => e.targetType === targetType && e.targetId === targetId);
  }

  async verifyIntegrity(): Promise<{ valid: boolean; corruptedIndices: number[] }> {
    return this.ledger.verifyIntegrity();
  }
}

