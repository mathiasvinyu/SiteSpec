import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  SessionApprovalProjection,
  ApproverVote,
  Decision,
  SessionApprovalProjectionSchema
} from '../models/approval-summary.js';
import { GovernanceGuard } from './governance-guard.js';

export interface RecordVoteInput {
  sessionId: string;
  userId: string;
  displayName: string;
  role: string;
  decision: 'approved' | 'rejected';
  notes?: string;
}

export class ApprovalVisibilityService {
  private projections: Map<string, SessionApprovalProjection> = new Map();
  private bus: RealtimeEventBus;

  constructor(bus?: RealtimeEventBus) {
    this.bus = bus || RealtimeEventBus.getInstance();
  }

  public initProjection(
    sessionId: string,
    proposalId?: string,
    requiredApprovals = 1,
    pendingApproverIds: string[] = []
  ): SessionApprovalProjection {
    const projection: SessionApprovalProjection = {
      sessionId,
      proposalId,
      overallStatus: 'pending',
      requiredApprovals,
      votes: [],
      pendingApprovers: pendingApproverIds,
      updatedAt: new Date().toISOString()
    };

    SessionApprovalProjectionSchema.parse(projection);
    this.projections.set(sessionId, projection);
    return projection;
  }

  public async recordVote(input: RecordVoteInput): Promise<SessionApprovalProjection> {
    if (!GovernanceGuard.canApprove(input.role)) {
      throw new Error(`Unauthorized: User role '${input.role}' cannot cast approval votes.`);
    }

    let projection = this.projections.get(input.sessionId);
    if (!projection) {
      projection = this.initProjection(input.sessionId);
    }

    const vote: ApproverVote = {
      userId: input.userId,
      displayName: input.displayName,
      role: input.role,
      decision: input.decision,
      notes: input.notes,
      timestamp: new Date().toISOString()
    };

    projection.votes = projection.votes.filter((v) => v.userId !== input.userId);
    projection.votes.push(vote);
    projection.pendingApprovers = projection.pendingApprovers.filter((id) => id !== input.userId);

    // Calculate overall status
    if (projection.votes.some((v) => v.decision === 'rejected')) {
      projection.overallStatus = 'rejected';
    } else {
      const approvedCount = projection.votes.filter((v) => v.decision === 'approved').length;
      if (approvedCount >= projection.requiredApprovals) {
        projection.overallStatus = 'approved';
      } else {
        projection.overallStatus = 'pending';
      }
    }

    projection.updatedAt = new Date().toISOString();

    await this.bus.publish({
      sessionId: input.sessionId,
      type: input.decision === 'approved' ? 'approval_granted' : 'approval_rejected',
      actorId: input.userId,
      actorName: input.displayName,
      payload: { vote, overallStatus: projection.overallStatus }
    });

    return projection;
  }

  public getProjection(sessionId: string): SessionApprovalProjection | null {
    return this.projections.get(sessionId) || null;
  }
}

