import { PresenceService } from './presence-service.js';
import { SessionParticipant } from '../models/participant.js';

export interface SessionRecoverySnapshot {
  sessionId: string;
  recoveredParticipant: SessionParticipant;
  activeParticipants: SessionParticipant[];
}

export class SessionRecoveryService {
  constructor(private presenceService: PresenceService) {}

  public async reconnect(
    sessionId: string,
    userId: string,
    displayName: string,
    role: any
  ): Promise<SessionRecoverySnapshot> {
    const recovered = await this.presenceService.recordPresence({
      sessionId,
      userId,
      displayName,
      role
    });

    const activeParticipants = this.presenceService.getParticipants(sessionId);

    return {
      sessionId,
      recoveredParticipant: recovered,
      activeParticipants
    };
  }
}

