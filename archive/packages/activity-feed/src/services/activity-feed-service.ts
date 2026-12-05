import { RealtimeEventBus, RealtimeEvent } from '@sitespec/realtime-events';
import { ActivityEvent, ActivityEventType, ActivityEventSchema } from '../models/activity-event.js';

export interface FeedFilter {
  type?: ActivityEventType;
  actorId?: string;
  sinceSeq?: number;
}

export class ActivityFeedService {
  private events: Map<string, ActivityEvent[]> = new Map();
  private bus: RealtimeEventBus;

  constructor(bus?: RealtimeEventBus) {
    this.bus = bus || RealtimeEventBus.getInstance();
  }

  public recordEvent(
    sessionId: string,
    type: ActivityEventType,
    actorId: string,
    actorName: string,
    summary: string,
    details?: Record<string, unknown>
  ): ActivityEvent {
    const list = this.events.get(sessionId) || [];
    const seq = list.length + 1;
    const now = new Date().toISOString();

    const event: ActivityEvent = {
      eventId: `act-${sessionId}-${seq}-${Date.now()}`,
      sessionId,
      seq,
      type,
      actorId,
      actorName,
      summary,
      timestamp: now,
      details
    };

    ActivityEventSchema.parse(event);
    list.push(event);
    this.events.set(sessionId, list);

    return event;
  }

  public getFeed(sessionId: string, filter?: FeedFilter): ActivityEvent[] {
    let list = this.events.get(sessionId) || [];

    if (filter?.sinceSeq !== undefined) {
      list = list.filter((e) => e.seq > filter.sinceSeq!);
    }
    if (filter?.type) {
      list = list.filter((e) => e.type === filter.type);
    }
    if (filter?.actorId) {
      list = list.filter((e) => e.actorId === filter.actorId);
    }

    return list.sort((a, b) => a.seq - b.seq);
  }

  public exportTimeline(sessionId: string): string {
    const feed = this.getFeed(sessionId);
    return feed
      .map((e) => `[${e.timestamp}] (${e.type}) ${e.actorName}: ${e.summary}`)
      .join('\n');
  }
}

