import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  ReviewSession,
  SessionStatus,
  SessionTarget,
  ReviewSessionSchema
} from '../models/session.js';
import { FileSessionStore, ISessionStore } from '../repository/session-store.js';

export interface CreateSessionInput {
  title: string;
  description?: string;
  target: SessionTarget;
  hostUserId: string;
  hostDisplayName: string;
  metadata?: Record<string, unknown>;
}

export class ReviewSessionService {
  private store: ISessionStore;
  private eventBus: RealtimeEventBus;

  constructor(store?: ISessionStore, eventBus?: RealtimeEventBus) {
    this.store = store || new FileSessionStore();
    this.eventBus = eventBus || RealtimeEventBus.getInstance();
  }

  public async createSession(input: CreateSessionInput): Promise<ReviewSession> {
    const timestamp = new Date().toISOString();
    const sessionId = `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const session: ReviewSession = {
      sessionId,
      title: input.title,
      description: input.description,
      status: 'created',
      target: input.target,
      hostUserId: input.hostUserId,
      hostDisplayName: input.hostDisplayName,
      participantIds: [input.hostUserId],
      createdAt: timestamp,
      updatedAt: timestamp,
      metadata: input.metadata
    };

    ReviewSessionSchema.parse(session);
    await this.store.save(session);

    await this.eventBus.publish({
      sessionId,
      type: 'session_created',
      actorId: input.hostUserId,
      actorName: input.hostDisplayName,
      payload: { session }
    });

    return session;
  }

  public async getSession(sessionId: string): Promise<ReviewSession | null> {
    return this.store.findById(sessionId);
  }

  public async listSessions(filter?: { status?: string; targetId?: string }): Promise<ReviewSession[]> {
    return this.store.list(filter);
  }

  public async joinSession(sessionId: string, userId: string, displayName: string): Promise<ReviewSession> {
    const session = await this.requireSession(sessionId);
    if (session.status === 'completed' || session.status === 'archived') {
      throw new Error(`Cannot join session ${sessionId} in status ${session.status}`);
    }

    if (!session.participantIds.includes(userId)) {
      session.participantIds.push(userId);
      session.updatedAt = new Date().toISOString();
      if (session.status === 'created') {
        session.status = 'active';
      }
      await this.store.save(session);
    }

    await this.eventBus.publish({
      sessionId,
      type: 'session_joined',
      actorId: userId,
      actorName: displayName,
      payload: { userId, displayName }
    });

    return session;
  }

  public async leaveSession(sessionId: string, userId: string, displayName: string): Promise<ReviewSession> {
    const session = await this.requireSession(sessionId);
    session.participantIds = session.participantIds.filter((id) => id !== userId);
    session.updatedAt = new Date().toISOString();
    await this.store.save(session);

    await this.eventBus.publish({
      sessionId,
      type: 'session_left',
      actorId: userId,
      actorName: displayName,
      payload: { userId }
    });

    return session;
  }

  public async updateStatus(
    sessionId: string,
    newStatus: SessionStatus,
    actorId: string,
    actorName: string
  ): Promise<ReviewSession> {
    const session = await this.requireSession(sessionId);
    const oldStatus = session.status;
    session.status = newStatus;
    session.updatedAt = new Date().toISOString();

    if (newStatus === 'completed') {
      session.completedAt = session.updatedAt;
    } else if (newStatus === 'archived') {
      session.archivedAt = session.updatedAt;
    }

    await this.store.save(session);

    await this.eventBus.publish({
      sessionId,
      type: 'session_status_changed',
      actorId,
      actorName,
      payload: { oldStatus, newStatus }
    });

    return session;
  }

  private async requireSession(sessionId: string): Promise<ReviewSession> {
    const session = await this.store.findById(sessionId);
    if (!session) {
      throw new Error(`Review session not found: ${sessionId}`);
    }
    return session;
  }
}

