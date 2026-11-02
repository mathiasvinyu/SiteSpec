import {
  GovernanceNotification,
  GovernanceNotificationSchema
} from '@sitespec/governance-model';

export type NotificationHandler = (event: GovernanceNotification) => Promise<void> | void;

export class GovernanceEventBus {
  private subscribers: Map<string, Set<NotificationHandler>> = new Map();

  subscribe(eventType: string, handler: NotificationHandler): () => void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, new Set());
    }
    this.subscribers.get(eventType)!.add(handler);

    return () => {
      this.subscribers.get(eventType)?.delete(handler);
    };
  }

  async publish(event: GovernanceNotification): Promise<void> {
    const validated = GovernanceNotificationSchema.parse(event);
    const handlers = this.subscribers.get(validated.eventType);
    if (handlers) {
      for (const handler of handlers) {
        await handler(validated);
      }
    }
  }
}

