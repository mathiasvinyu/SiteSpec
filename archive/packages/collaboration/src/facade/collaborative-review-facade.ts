import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  ReviewSessionService,
  SessionTarget,
  ReviewSession
} from '@sitespec/review-sessions';
import { PresenceService } from '@sitespec/presence';
import { AnnotationService } from '@sitespec/review-annotations';
import { ActivityFeedService } from '@sitespec/activity-feed';
import { ApprovalVisibilityService } from '../services/approval-visibility-service.js';
import { ProposalSessionBinder } from '../integrations/proposal-session-binder.js';
import { AnalystSessionBridge } from '../integrations/analyst-session-bridge.js';
import { NotificationService, ReminderService } from '../services/notification-service.js';
import {
  AuditCollaborationAdapter,
  TimelineCollaborationBridge
} from '../integrations/audit-collaboration-adapter.js';

export interface StartReviewSessionInput {
  title: string;
  description?: string;
  target: SessionTarget;
  hostUserId: string;
  hostDisplayName: string;
}

export class CollaborativeReviewFacade {
  public readonly eventBus: RealtimeEventBus;
  public readonly sessionService: ReviewSessionService;
  public readonly presenceService: PresenceService;
  public readonly annotationService: AnnotationService;
  public readonly feedService: ActivityFeedService;
  public readonly approvalService: ApprovalVisibilityService;
  public readonly proposalBinder: ProposalSessionBinder;
  public readonly analystBridge: AnalystSessionBridge;
  public readonly notificationService: NotificationService;
  public readonly reminderService: ReminderService;
  public readonly auditAdapter: AuditCollaborationAdapter;

  constructor(customAuditAdapter?: AuditCollaborationAdapter) {
    this.eventBus = RealtimeEventBus.getInstance();
    this.sessionService = new ReviewSessionService(undefined, this.eventBus);
    this.presenceService = new PresenceService(this.eventBus);
    this.annotationService = new AnnotationService(undefined, this.eventBus);
    this.feedService = new ActivityFeedService(this.eventBus);
    this.approvalService = new ApprovalVisibilityService(this.eventBus);
    this.proposalBinder = new ProposalSessionBinder(this.annotationService);
    this.analystBridge = new AnalystSessionBridge(undefined, this.eventBus);
    this.notificationService = new NotificationService();
    this.reminderService = new ReminderService(this.notificationService);
    this.auditAdapter = customAuditAdapter || new AuditCollaborationAdapter();

    // Auto-record to live feed and audit ledger
    this.eventBus.subscribe('*', async (event) => {
      // Record in activity feed
      this.feedService.recordEvent(
        event.sessionId,
        'Review Started', // default category
        event.actorId,
        event.actorName,
        `Event: ${event.type}`,
        event.payload
      );
      // Forward to audit ledger
      await this.auditAdapter.recordCollaborationEvent(event);
    });
  }

  public async startSession(input: StartReviewSessionInput): Promise<ReviewSession> {
    const session = await this.sessionService.createSession({
      title: input.title,
      description: input.description,
      target: input.target,
      hostUserId: input.hostUserId,
      hostDisplayName: input.hostDisplayName
    });

    await this.presenceService.recordPresence({
      sessionId: session.sessionId,
      userId: input.hostUserId,
      displayName: input.hostDisplayName,
      role: 'Author'
    });

    this.feedService.recordEvent(
      session.sessionId,
      'Review Started',
      input.hostUserId,
      input.hostDisplayName,
      `Session "${input.title}" started by ${input.hostDisplayName}`
    );

    return session;
  }

  public async joinParticipant(
    sessionId: string,
    userId: string,
    displayName: string,
    role: any
  ) {
    await this.sessionService.joinSession(sessionId, userId, displayName);
    return this.presenceService.recordPresence({
      sessionId,
      userId,
      displayName,
      role
    });
  }

  public async closeSession(sessionId: string, actorId: string, actorName: string, role: string) {
    const session = await this.sessionService.getSession(sessionId);
    if (!session) throw new Error(`Session ${sessionId} not found.`);

    await this.sessionService.updateStatus(sessionId, 'completed', actorId, actorName);
    this.feedService.recordEvent(
      sessionId,
      'Session Closed',
      actorId,
      actorName,
      `Session closed by ${actorName}`
    );

    TimelineCollaborationBridge.createMilestoneRecord(
      sessionId,
      session.title,
      'completed',
      actorName
    );

    return session;
  }
}

