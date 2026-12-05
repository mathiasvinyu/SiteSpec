import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  SessionParticipant,
  ParticipantRole,
  PresenceStatus,
  ParticipantFocus,
  SessionParticipantSchema
} from '../models/participant.js';

export interface JoinPresenceInput {
  sessionId: string;
  userId: string;
  displayName: string;
  role: ParticipantRole;
  focus?: { targetType: string; targetKey: string };
}

export class PresenceService {
  private participants: Map<string, SessionParticipant> = new Map();
  private eventBus: RealtimeEventBus;

  constructor(eventBus?: RealtimeEventBus) {
    this.eventBus = eventBus || RealtimeEventBus.getInstance();
  }

  private getKey(sessionId: string, userId: string): string {
    return `${sessionId}:${userId}`;
  }

  public async recordPresence(input: JoinPresenceInput): Promise<SessionParticipant> {
    const key = this.getKey(input.sessionId, input.userId);
    const now = new Date().toISOString();

    const focus: ParticipantFocus | undefined = input.focus
      ? {
          targetType: input.focus.targetType,
          targetKey: input.focus.targetKey,
          updatedAt: now
        }
      : undefined;

    const participant: SessionParticipant = {
      participantId: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sessionId: input.sessionId,
      userId: input.userId,
      displayName: input.displayName,
      role: input.role,
      status: 'active',
      joinedAt: now,
      lastHeartbeatAt: now,
      focus
    };

    SessionParticipantSchema.parse(participant);
    this.participants.set(key, participant);

    await this.eventBus.publish({
      sessionId: input.sessionId,
      type: 'presence_updated',
      actorId: input.userId,
      actorName: input.displayName,
      payload: { participant }
    });

    return participant;
  }

  public async heartbeat(sessionId: string, userId: string): Promise<SessionParticipant | null> {
    const key = this.getKey(sessionId, userId);
    const participant = this.participants.get(key);
    if (!participant) return null;

    participant.lastHeartbeatAt = new Date().toISOString();
    participant.status = 'active';

    return participant;
  }

  public async updateFocus(
    sessionId: string,
    userId: string,
    targetType: string,
    targetKey: string
  ): Promise<SessionParticipant | null> {
    const key = this.getKey(sessionId, userId);
    const participant = this.participants.get(key);
    if (!participant) return null;

    participant.focus = {
      targetType,
      targetKey,
      updatedAt: new Date().toISOString()
    };
    participant.status = 'active';

    await this.eventBus.publish({
      sessionId,
      type: 'presence_updated',
      actorId: userId,
      actorName: participant.displayName,
      payload: { participant }
    });

    return participant;
  }

  public getParticipants(sessionId: string): SessionParticipant[] {
    return Array.from(this.participants.values()).filter((p) => p.sessionId === sessionId);
  }

  public getViewers(sessionId: string): SessionParticipant[] {
    return this.getParticipants(sessionId).filter((p) => p.role === 'Observer');
  }

  public getReviewers(sessionId: string): SessionParticipant[] {
    return this.getParticipants(sessionId).filter((p) => p.role === 'Reviewer');
  }

  public getApprovers(sessionId: string): SessionParticipant[] {
    return this.getParticipants(sessionId).filter((p) => p.role === 'Approver');
  }

  public sweepInactivity(sessionId: string, idleTimeoutMs = 15000, disconnectTimeoutMs = 30000): void {
    const now = Date.now();
    for (const p of this.getParticipants(sessionId)) {
      const elapsed = now - new Date(p.lastHeartbeatAt).getTime();
      if (elapsed > disconnectTimeoutMs) {
        p.status = 'disconnected';
      } else if (elapsed > idleTimeoutMs) {
        p.status = 'idle';
      }
    }
  }
}

