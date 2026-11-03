import { ReviewThread } from '../models/comment.js';

export interface ThreadSummary {
  threadId: string;
  totalComments: number;
  questionCount: number;
  decisionNoteCount: number;
  reviewNoteCount: number;
  status: string;
  participants: string[];
  keyDecisions: string[];
}

export class ThreadSummaryService {
  public static summarize(thread: ReviewThread): ThreadSummary {
    const participants = Array.from(new Set(thread.comments.map((c) => c.authorName)));
    const keyDecisions = thread.comments
      .filter((c) => c.type === 'decision_note')
      .map((c) => c.content);

    return {
      threadId: thread.threadId,
      totalComments: thread.comments.length,
      questionCount: thread.comments.filter((c) => c.type === 'question').length,
      decisionNoteCount: thread.comments.filter((c) => c.type === 'decision_note').length,
      reviewNoteCount: thread.comments.filter((c) => c.type === 'review_note').length,
      status: thread.status,
      participants,
      keyDecisions
    };
  }
}

