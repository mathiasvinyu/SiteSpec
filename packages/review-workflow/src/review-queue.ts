import { ReviewCycle, WorkflowState } from '@sitespec/governance-model';

export class ReviewQueue {
  static getPendingReviewsForActor(cycles: ReviewCycle[], actorId: string): ReviewCycle[] {
    return cycles.filter((cycle) => {
      if (cycle.state !== WorkflowState.IN_REVIEW && cycle.state !== WorkflowState.CHANGES_REQUESTED) {
        return false;
      }
      return cycle.assignments.some((a) => a.actorId === actorId);
    });
  }
}

