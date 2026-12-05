export interface ReviewApprovalStage {
  applicationId: string;
  projectId: string;
  stage: 'pending_human_review' | 'approved' | 'rejected';
  diffCount: number;
  reviewedBy?: string;
  reviewedAt?: string;
}

export class AcceleratorReviewBridge {
  public stageForReview(applicationId: string, projectId: string, diffCount: number): ReviewApprovalStage {
    return {
      applicationId,
      projectId,
      stage: 'pending_human_review',
      diffCount
    };
  }

  public approveStage(stage: ReviewApprovalStage, reviewer: string): ReviewApprovalStage {
    return {
      ...stage,
      stage: 'approved',
      reviewedBy: reviewer,
      reviewedAt: new Date().toISOString()
    };
  }
}

