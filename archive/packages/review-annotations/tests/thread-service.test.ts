import { describe, it, expect, beforeEach } from 'vitest';
import { ThreadService } from '../src/services/thread-service.js';
import { ThreadSummaryService } from '../src/services/thread-summary-service.js';
import { RealtimeEventBus } from '@sitespec/realtime-events';

describe('ThreadService & Discussion Lifecycle', () => {
  let threadService: ThreadService;
  let eventBus: RealtimeEventBus;

  beforeEach(() => {
    eventBus = RealtimeEventBus.getInstance();
    eventBus.resetAll();
    threadService = new ThreadService(eventBus);
  });

  it('creates an open thread with initial question comment', async () => {
    const thread = await threadService.createThread({
      sessionId: 'sess-1',
      title: 'Tax Calculation',
      creatorId: 'user-bob',
      creatorName: 'Bob',
      initialComment: {
        type: 'question',
        content: 'Is customerTaxId mandatory?'
      }
    });

    expect(thread.status).toBe('open');
    expect(thread.comments).toHaveLength(1);
    expect(thread.comments[0].type).toBe('question');
  });

  it('transitions to in_discussion on replies and tracks decision notes', async () => {
    const thread = await threadService.createThread({
      sessionId: 'sess-1',
      creatorId: 'user-bob',
      creatorName: 'Bob',
      initialComment: {
        type: 'question',
        content: 'Question 1'
      }
    });

    await threadService.addReply({
      sessionId: 'sess-1',
      threadId: thread.threadId,
      authorId: 'user-alice',
      authorName: 'Alice',
      type: 'decision_note',
      content: 'Decision: It is optional for B2C.'
    });

    const updated = threadService.getThread(thread.threadId);
    expect(updated?.status).toBe('in_discussion');
    expect(updated?.comments).toHaveLength(2);

    const summary = ThreadSummaryService.summarize(updated!);
    expect(summary.decisionNoteCount).toBe(1);
    expect(summary.keyDecisions).toContain('Decision: It is optional for B2C.');

    await threadService.updateThreadStatus(
      thread.threadId,
      'resolved',
      'user-carol',
      'Carol',
      'Agreed in live review'
    );

    const resolved = threadService.getThread(thread.threadId);
    expect(resolved?.status).toBe('resolved');
    expect(resolved?.resolutionNote).toBe('Agreed in live review');
  });
});

