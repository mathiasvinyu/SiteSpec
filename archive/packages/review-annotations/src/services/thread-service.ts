import { RealtimeEventBus } from '@sitespec/realtime-events';
import {
  ReviewComment,
  ReviewThread,
  CommentType,
  ThreadStatus,
  ReviewThreadSchema,
  ReviewCommentSchema
} from '../models/comment.js';

export interface CreateThreadInput {
  sessionId: string;
  title?: string;
  creatorId: string;
  creatorName: string;
  creatorRole?: string;
  initialComment: {
    type: CommentType;
    content: string;
  };
}

export interface AddReplyInput {
  sessionId: string;
  threadId: string;
  parentCommentId?: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  type: CommentType;
  content: string;
}

export class ThreadService {
  private threads: Map<string, ReviewThread> = new Map();
  private eventBus: RealtimeEventBus;

  constructor(eventBus?: RealtimeEventBus) {
    this.eventBus = eventBus || RealtimeEventBus.getInstance();
  }

  public async createThread(input: CreateThreadInput): Promise<ReviewThread> {
    const threadId = `th-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const commentId = `cm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const initialComment: ReviewComment = {
      commentId,
      threadId,
      sessionId: input.sessionId,
      authorId: input.creatorId,
      authorName: input.creatorName,
      authorRole: input.creatorRole || 'Reviewer',
      type: input.initialComment.type,
      content: input.initialComment.content,
      createdAt: now
    };

    const thread: ReviewThread = {
      threadId,
      sessionId: input.sessionId,
      title: input.title,
      status: 'open',
      createdBy: input.creatorId,
      createdAt: now,
      comments: [initialComment]
    };

    ReviewThreadSchema.parse(thread);
    this.threads.set(threadId, thread);

    await this.eventBus.publish({
      sessionId: input.sessionId,
      type: 'comment_added',
      actorId: input.creatorId,
      actorName: input.creatorName,
      payload: { threadId, comment: initialComment }
    });

    return thread;
  }

  public async addReply(input: AddReplyInput): Promise<ReviewComment> {
    const thread = this.threads.get(input.threadId);
    if (!thread) {
      throw new Error(`Thread not found: ${input.threadId}`);
    }
    if (thread.status === 'closed') {
      throw new Error(`Cannot add reply to closed thread ${input.threadId}`);
    }

    const commentId = `cm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const reply: ReviewComment = {
      commentId,
      threadId: input.threadId,
      sessionId: input.sessionId,
      parentCommentId: input.parentCommentId,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole || 'Reviewer',
      type: input.type,
      content: input.content,
      createdAt: now
    };

    ReviewCommentSchema.parse(reply);
    thread.comments.push(reply);

    if (thread.status === 'open' && thread.comments.length > 1) {
      thread.status = 'in_discussion';
    }

    await this.eventBus.publish({
      sessionId: input.sessionId,
      type: 'comment_added',
      actorId: input.authorId,
      actorName: input.authorName,
      payload: { threadId: input.threadId, comment: reply }
    });

    return reply;
  }

  public async updateThreadStatus(
    threadId: string,
    status: ThreadStatus,
    actorId: string,
    actorName: string,
    resolutionNote?: string
  ): Promise<ReviewThread> {
    const thread = this.threads.get(threadId);
    if (!thread) {
      throw new Error(`Thread not found: ${threadId}`);
    }

    thread.status = status;
    if (status === 'resolved' || status === 'closed') {
      thread.resolvedBy = actorId;
      thread.resolvedAt = new Date().toISOString();
      thread.resolutionNote = resolutionNote;
    }

    await this.eventBus.publish({
      sessionId: thread.sessionId,
      type: 'thread_status_changed',
      actorId,
      actorName,
      payload: { threadId, status, resolutionNote }
    });

    return thread;
  }

  public getThread(threadId: string): ReviewThread | null {
    return this.threads.get(threadId) || null;
  }

  public listThreadsForSession(sessionId: string): ReviewThread[] {
    return Array.from(this.threads.values()).filter((t) => t.sessionId === sessionId);
  }
}

