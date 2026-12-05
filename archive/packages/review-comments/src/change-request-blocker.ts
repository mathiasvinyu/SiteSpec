import {
  FeedbackItem,
  FeedbackType,
  FeedbackStatus
} from '@sitespec/governance-model';

export class ChangeRequestBlocker {
  /**
   * Returns true if any Change Request is still Open or Addressed (i.e. not Resolved)
   */
  static hasBlockingChangeRequests(comments: FeedbackItem[]): boolean {
    return comments.some(
      (c) => c.type === FeedbackType.CHANGE_REQUEST && c.status !== FeedbackStatus.RESOLVED
    );
  }

  /**
   * Returns count of unresolved change requests
   */
  static countBlockers(comments: FeedbackItem[]): number {
    return comments.filter(
      (c) => c.type === FeedbackType.CHANGE_REQUEST && c.status !== FeedbackStatus.RESOLVED
    ).length;
  }
}

