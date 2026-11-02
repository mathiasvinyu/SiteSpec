export type ProposalStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUPERSEDED'
  | 'APPLIED';

export type OperationAction = 'add' | 'remove' | 'modify' | 'rename' | 'move';

export type IntentCategory =
  | 'BUSINESS_CHANGE'
  | 'ARCHITECTURE_CHANGE'
  | 'CONTENT_CHANGE'
  | 'DESIGN_CHANGE'
  | 'MULTI_BLUEPRINT_CHANGE'
  | 'AMBIGUOUS'
  | 'OUT_OF_SCOPE';

export type TargetDomain =
  | 'PAGES'
  | 'NAVIGATION'
  | 'CONTENT_ENTITIES'
  | 'TAXONOMIES'
  | 'DESIGN_TOKENS'
  | 'BUSINESS_GOALS';

export interface RefinementRequest {
  id: string;
  prompt: string;
  baselineRevisionId: string;
  author?: string;
  createdAt: string;
}

export interface RefinementIntent {
  id: string;
  requestId: string;
  primaryCategory: IntentCategory;
  secondaryCategories: IntentCategory[];
  targetDomains: TargetDomain[];
  confidence: number; // 0.0 to 1.0
  summary: string;
  detectedKeywords: string[];
  ambiguities?: string[];
  suggestedClarifications?: string[];
}

export interface ProposedOperation {
  id: string;
  target: string; // Hierarchical target path: e.g. "architecture.pages", "contentModel.entities"
  action: OperationAction;
  payload: unknown;
  previousValue?: unknown;
  rationaleId?: string;
  rationale?: string;
}

export interface ChangeRationale {
  id: string;
  operationId: string;
  title: string;
  reason: string;
  businessDriver?: string;
  architecturalPattern?: string;
}

export interface ProposalDiffSummary {
  changeSetId?: string;
  addedCount: number;
  modifiedCount: number;
  removedCount: number;
  movedCount: number;
  renamedCount: number;
  summaryText: string;
}

export interface ProposalSummary {
  addedCount: number;
  modifiedCount: number;
  removedCount: number;
  movedCount: number;
  renamedCount: number;
  affectedBlueprints: string[];
}

export interface ProposalReview {
  status: ProposalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  feedback?: string;
}

export interface ChangeProposal {
  id: string;
  sourceRequest: string;
  requestId: string;
  baselineRevisionId: string;
  intent: RefinementIntent;
  proposedOperations: ProposedOperation[];
  rationales: ChangeRationale[];
  impactAnalysis?: unknown;
  diff?: ProposalDiffSummary;
  status: ProposalStatus;
  summary: ProposalSummary;
  review?: ProposalReview;
  createdAt: string;
  updatedAt: string;
}

