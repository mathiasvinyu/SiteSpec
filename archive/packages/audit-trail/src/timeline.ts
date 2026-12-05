import { AuditEntry, TargetType } from '@sitespec/governance-model';

export interface ActivityMilestone {
  id: string;
  type: 'Version Created' | 'Review Requested' | 'Changes Requested' | 'Version Approved' | 'Version Rejected' | 'Version Published';
  timestamp: string;
  actorName: string;
  targetType: TargetType;
  targetVersion: string;
  summary: string;
  auditEntryId: string;
}

export class ActivityTimelineAggregator {
  static aggregateMilestones(entries: AuditEntry[]): ActivityMilestone[] {
    const milestones: ActivityMilestone[] = [];

    for (const e of entries) {
      let type: ActivityMilestone['type'] | undefined;
      let summary = e.action;

      if (e.action === 'CREATE_CYCLE' || e.action === 'CREATE_VERSION') {
        type = 'Version Created';
        summary = `Version ${e.targetVersion} created by ${e.actorName}`;
      } else if (e.action === 'SUBMIT_FOR_REVIEW') {
        type = 'Review Requested';
        summary = `Review requested by ${e.actorName}`;
      } else if (e.action === 'REQUEST_CHANGES') {
        type = 'Changes Requested';
        summary = `Changes requested by ${e.actorName}: ${e.rationale || 'Revision required'}`;
      } else if (e.action === 'APPROVE_GATE' || e.afterState === 'Approved') {
        type = 'Version Approved';
        summary = `Approved by ${e.actorName}: ${e.rationale || 'Sign-off complete'}`;
      } else if (e.action === 'REJECT_GATE' || e.afterState === 'Rejected') {
        type = 'Version Rejected';
        summary = `Rejected by ${e.actorName}: ${e.rationale || 'Rejected'}`;
      } else if (e.action === 'PUBLISH_VERSION') {
        type = 'Version Published';
        summary = `Version ${e.targetVersion} published`;
      }

      if (type) {
        milestones.push({
          id: `ms_${e.id}`,
          type,
          timestamp: e.timestamp,
          actorName: e.actorName,
          targetType: e.targetType,
          targetVersion: e.targetVersion,
          summary,
          auditEntryId: e.id
        });
      }
    }

    return milestones;
  }
}

