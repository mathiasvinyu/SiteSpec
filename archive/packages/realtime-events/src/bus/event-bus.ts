import { z } from 'zod';

export const RealtimeEventTypeSchema = z.enum([
  'session_created',
  'session_joined',
  'session_left',
  'session_status_changed',
  'presence_updated',
  'annotation_created',
  'comment_added',
  'thread_status_changed',
  'approval_requested',
  'approval_granted',
  'approval_rejected',
  'analyst_query_broadcast',
  'notification_dispatched'
]);

export type RealtimeEventType = z.infer<typeof RealtimeEventTypeSchema>;

export const RealtimeEventSchema = z.object({
  eventId: z.string().min(1),
  sessionId: z.string().min(1),
  seq: z.number().int().nonnegative(),
  type: RealtimeEventTypeSchema,
  actorId: z.string().min(1),
  actorName: z.string().min(1),
  timestamp: z.string(),
  payload: z.record(z.unknown())
});

export type RealtimeEvent = z.infer<typeof RealtimeEventSchema>;

export type EventHandler = (event: RealtimeEvent) => void | Promise<void>;

export interface IRealtimeEventBus {
  publish(event: Omit<RealtimeEvent, 'eventId' | 'seq' | 'timestamp'>): Promise<RealtimeEvent>;
  subscribe(sessionId: string, handler: EventHandler): () => void;
  getHistory(sessionId: string, sinceSeq?: number): RealtimeEvent[];
  clearSession(sessionId: string): void;
}

export class RealtimeEventBus implements IRealtimeEventBus {
  private static instance: RealtimeEventBus;
  private subscribers: Map<string, Set<EventHandler>> = new Map();
  private wildcardSubscribers: Set<EventHandler> = new Set();
  private eventLogs: Map<string, RealtimeEvent[]> = new Map();
  private sequenceCounters: Map<string, number> = new Map();

  public static getInstance(): RealtimeEventBus {
    if (!RealtimeEventBus.instance) {
      RealtimeEventBus.instance = new RealtimeEventBus();
    }
    return RealtimeEventBus.instance;
  }

  public async publish(eventData: Omit<RealtimeEvent, 'eventId' | 'seq' | 'timestamp'>): Promise<RealtimeEvent> {
    const currentSeq = (this.sequenceCounters.get(eventData.sessionId) || 0) + 1;
    this.sequenceCounters.set(eventData.sessionId, currentSeq);

    const event: RealtimeEvent = {
      ...eventData,
      eventId: `evt-${eventData.sessionId}-${currentSeq}-${Date.now()}`,
      seq: currentSeq,
      timestamp: new Date().toISOString()
    };

    // Store in log
    if (!this.eventLogs.has(eventData.sessionId)) {
      this.eventLogs.set(eventData.sessionId, []);
    }
    this.eventLogs.get(eventData.sessionId)!.push(event);

    // Broadcast to session-specific subscribers
    const sessionSubscribers = this.subscribers.get(eventData.sessionId);
    if (sessionSubscribers) {
      for (const handler of sessionSubscribers) {
        try {
          await handler(event);
        } catch (err) {
          console.error(`Error in session subscriber for ${eventData.sessionId}:`, err);
        }
      }
    }

    // Broadcast to wildcard subscribers
    for (const handler of this.wildcardSubscribers) {
      try {
        await handler(event);
      } catch (err) {
        console.error(`Error in wildcard subscriber:`, err);
      }
    }

    return event;
  }

  public subscribe(sessionId: string, handler: EventHandler): () => void {
    if (sessionId === '*') {
      this.wildcardSubscribers.add(handler);
      return () => {
        this.wildcardSubscribers.delete(handler);
      };
    }

    if (!this.subscribers.has(sessionId)) {
      this.subscribers.set(sessionId, new Set());
    }
    const handlers = this.subscribers.get(sessionId)!;
    handlers.add(handler);

    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.subscribers.delete(sessionId);
      }
    };
  }

  public getHistory(sessionId: string, sinceSeq = 0): RealtimeEvent[] {
    const logs = this.eventLogs.get(sessionId) || [];
    return logs.filter((e) => e.seq > sinceSeq);
  }

  public clearSession(sessionId: string): void {
    this.subscribers.delete(sessionId);
    this.eventLogs.delete(sessionId);
    this.sequenceCounters.delete(sessionId);
  }

  public resetAll(): void {
    this.subscribers.clear();
    this.wildcardSubscribers.clear();
    this.eventLogs.clear();
    this.sequenceCounters.clear();
  }
}
