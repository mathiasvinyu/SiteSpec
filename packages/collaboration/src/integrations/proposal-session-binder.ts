import { ReviewSession } from '@sitespec/review-sessions';
import { AnnotationService } from '@sitespec/review-annotations';

export interface ProposalBinding {
  proposalId: string;
  sessionId: string;
  diffSummary?: string;
  status: 'under_review' | 'approved' | 'rejected' | 'applied';
}

export class ProposalSessionBinder {
  private bindings: Map<string, ProposalBinding> = new Map();

  constructor(private annotationService: AnnotationService) {}

  public bindProposal(proposalId: string, session: ReviewSession, diffSummary?: string): ProposalBinding {
    const binding: ProposalBinding = {
      proposalId,
      sessionId: session.sessionId,
      diffSummary,
      status: 'under_review'
    };
    this.bindings.set(proposalId, binding);
    return binding;
  }

  public getBinding(proposalId: string): ProposalBinding | null {
    return this.bindings.get(proposalId) || null;
  }

  public async commentOnDiffElement(
    proposalId: string,
    diffElementPath: string,
    authorId: string,
    authorName: string,
    commentText: string
  ) {
    const binding = this.getBinding(proposalId);
    if (!binding) {
      throw new Error(`Proposal ${proposalId} is not bound to any review session.`);
    }

    return this.annotationService.createAnnotation({
      sessionId: binding.sessionId,
      targetType: 'change_proposal',
      targetKey: `${proposalId}#${diffElementPath}`,
      title: `Diff review: ${diffElementPath}`,
      creatorId: authorId,
      creatorName: authorName,
      initialComment: {
        type: 'comment',
        content: commentText
      }
    });
  }
}

