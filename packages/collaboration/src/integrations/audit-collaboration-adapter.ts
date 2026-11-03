import { RealtimeEvent } from '@sitespec/realtime-events';
import { AuditLedger } from '@sitespec/audit-trail';
import { TargetType, ReviewerRole } from '@sitespec/governance-model';

export class AuditCollaborationAdapter {
  private auditLedger: AuditLedger;

  constructor(auditLedger?: AuditLedger) {
    this.auditLedger = auditLedger || new AuditLedger();
  }

  public async recordCollaborationEvent(event: RealtimeEvent) {
    return this.auditLedger.append({
      actorId: event.actorId,
      actorName: event.actorName,
      actorRole: ReviewerRole.REVIEWER,
      action: `COLLABORATION_${event.type.toUpperCase()}`,
      targetType: TargetType.SITESPEC,
      targetId: event.sessionId,
      targetVersion: '1.0.0',
      metadata: {
        seq: event.seq,
        timestamp: event.timestamp,
        ...event.payload
      }
    });
  }

  public getLedger(): AuditLedger {
    return this.auditLedger;
  }
}

export class TimelineCollaborationBridge {
  public static createMilestoneRecord(
    sessionId: string,
    title: string,
    status: string,
    actor: string
  ) {
    return {
      category: 'Governance Review',
      title: `Review Session: ${title} (${status})`,
      description: `Collaborative review milestone logged by ${actor}`,
      sessionId,
      timestamp: new Date().toISOString()
    };
  }
}
