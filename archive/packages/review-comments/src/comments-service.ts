import {
  FeedbackItem,
  FeedbackType,
  FeedbackStatus,
  ReviewerRole,
  TargetType,
  GovernanceValidationError
} from '@sitespec/governance-model';
import { ElementPointer } from './element-pointer.js';
import { CommentStore } from './store/comment-store.js';
import { ChangeRequestBlocker } from './change-request-blocker.js';

export interface AddFeedbackInput {
  reviewCycleId: string;
  targetType: TargetType;
  targetId: string;
  targetVersion: string;
  elementPath?: string;
  authorId: string;
  authorName: string;
  authorRole: ReviewerRole;
  type: FeedbackType;
  content: string;
  parentId?: string;
}

export class ReviewCommentsService {
  private store: CommentStore;

  constructor(customStore?: CommentStore) {
    this.store = customStore || new CommentStore();
  }

  async addFeedback(input: AddFeedbackInput): Promise<FeedbackItem> {
    if (input.elementPath && !ElementPointer.isValid(input.elementPath)) {
      throw new GovernanceValidationError(`Invalid RFC 6901 JSON pointer path: '${input.elementPath}'`);
    }

    const now = new Date().toISOString();
    const item: FeedbackItem = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      reviewCycleId: input.reviewCycleId,
      targetType: input.targetType,
      targetId: input.targetId,
      targetVersion: input.targetVersion,
      elementPath: input.elementPath,
      authorId: input.authorId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      type: input.type,
      status: FeedbackStatus.OPEN,
      content: input.content,
      createdAt: now,
      updatedAt: now,
      parentId: input.parentId
    };

    await this.store.saveComment(item);
    return item;
  }

  async getFeedbackForCycle(
    cycleId: string,
    options?: { elementPath?: string; status?: FeedbackStatus }
  ): Promise<FeedbackItem[]> {
    let list = await this.store.getComments(cycleId);
    if (options?.elementPath) {
      list = list.filter((item) => item.elementPath === options.elementPath);
    }
    if (options?.status) {
      list = list.filter((item) => item.status === options.status);
    }
    return list;
  }

  async updateFeedbackStatus(
    cycleId: string,
    feedbackId: string,
    status: FeedbackStatus,
    actorId: string
  ): Promise<FeedbackItem> {
    const list = await this.store.getComments(cycleId);
    const item = list.find((c) => c.id === feedbackId);
    if (!item) {
      throw new GovernanceValidationError(`Feedback item '${feedbackId}' not found in cycle '${cycleId}'.`);
    }

    item.status = status;
    item.updatedAt = new Date().toISOString();
    if (status === FeedbackStatus.RESOLVED) {
      item.resolvedAt = item.updatedAt;
      item.resolvedBy = actorId;
    }

    await this.store.saveComment(item);
    return item;
  }

  async hasBlockingChangeRequests(cycleId: string): Promise<boolean> {
    const list = await this.store.getComments(cycleId);
    return ChangeRequestBlocker.hasBlockingChangeRequests(list);
  }
}

