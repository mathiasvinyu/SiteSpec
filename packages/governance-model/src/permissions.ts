import { ReviewerRole } from './enums.js';

export type GovernanceAction =
  | 'EDIT_DRAFT'
  | 'SUBMIT_FOR_REVIEW'
  | 'RECALL_TO_DRAFT'
  | 'ADD_COMMENT'
  | 'ASK_QUESTION'
  | 'REQUEST_CHANGES'
  | 'RESOLVE_CHANGE_REQUEST'
  | 'APPROVE_GATE'
  | 'REJECT_GATE'
  | 'ASSIGN_STAKEHOLDER'
  | 'REMOVE_STAKEHOLDER'
  | 'CONFIGURE_STRATEGY'
  | 'ARCHIVE_CYCLE'
  | 'OVERRIDE_DEADLOCK';

export const ROLE_PERMISSIONS: Record<ReviewerRole, Set<GovernanceAction>> = {
  [ReviewerRole.AUTHOR]: new Set<GovernanceAction>([
    'EDIT_DRAFT',
    'SUBMIT_FOR_REVIEW',
    'RECALL_TO_DRAFT',
    'ADD_COMMENT',
    'ASK_QUESTION',
    'RESOLVE_CHANGE_REQUEST'
  ]),
  [ReviewerRole.REVIEWER]: new Set<GovernanceAction>([
    'ADD_COMMENT',
    'ASK_QUESTION',
    'REQUEST_CHANGES',
    'RESOLVE_CHANGE_REQUEST'
  ]),
  [ReviewerRole.APPROVER]: new Set<GovernanceAction>([
    'ADD_COMMENT',
    'ASK_QUESTION',
    'REQUEST_CHANGES',
    'RESOLVE_CHANGE_REQUEST',
    'APPROVE_GATE',
    'REJECT_GATE'
  ]),
  [ReviewerRole.OBSERVER]: new Set<GovernanceAction>([]), // Read only
  [ReviewerRole.ADMINISTRATOR]: new Set<GovernanceAction>([
    'EDIT_DRAFT',
    'SUBMIT_FOR_REVIEW',
    'RECALL_TO_DRAFT',
    'ADD_COMMENT',
    'ASK_QUESTION',
    'REQUEST_CHANGES',
    'RESOLVE_CHANGE_REQUEST',
    'APPROVE_GATE',
    'REJECT_GATE',
    'ASSIGN_STAKEHOLDER',
    'REMOVE_STAKEHOLDER',
    'CONFIGURE_STRATEGY',
    'ARCHIVE_CYCLE',
    'OVERRIDE_DEADLOCK'
  ])
};

export function isActionPermitted(role: ReviewerRole, action: GovernanceAction): boolean {
  return ROLE_PERMISSIONS[role]?.has(action) ?? false;
}

