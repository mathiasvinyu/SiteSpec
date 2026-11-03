import { describe, it, expect, beforeEach } from 'vitest';
import { ActivityFeedService } from '../src/services/activity-feed-service.js';

describe('ActivityFeedService', () => {
  let feedService: ActivityFeedService;

  beforeEach(() => {
    feedService = new ActivityFeedService();
  });

  it('records chronological events with monotonic sequence numbers and filters', () => {
    feedService.recordEvent('s1', 'Review Started', 'u1', 'Alice', 'Alice started the review');
    feedService.recordEvent('s1', 'Comment Added', 'u2', 'Bob', 'Bob commented on tax calculation');
    feedService.recordEvent('s1', 'Approval Granted', 'u3', 'Carol', 'Carol approved proposal');

    const allEvents = feedService.getFeed('s1');
    expect(allEvents).toHaveLength(3);
    expect(allEvents[0].seq).toBe(1);
    expect(allEvents[1].seq).toBe(2);
    expect(allEvents[2].seq).toBe(3);

    const commentsOnly = feedService.getFeed('s1', { type: 'Comment Added' });
    expect(commentsOnly).toHaveLength(1);
    expect(commentsOnly[0].actorName).toBe('Bob');

    const timeline = feedService.exportTimeline('s1');
    expect(timeline).toContain('(Review Started) Alice');
    expect(timeline).toContain('(Approval Granted) Carol');
  });
});

