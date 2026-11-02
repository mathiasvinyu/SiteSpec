export enum WorkflowState {
  DRAFT = 'Draft',
  IN_REVIEW = 'In Review',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  ARCHIVED = 'Archived'
}

export enum ReviewerRole {
  AUTHOR = 'Author',
  REVIEWER = 'Reviewer',
  APPROVER = 'Approver',
  OBSERVER = 'Observer',
  ADMINISTRATOR = 'Administrator'
}

export enum TargetType {
  BUSINESS_PROFILE = 'Business Profile',
  ARCHITECTURE_BLUEPRINT = 'Architecture Blueprint',
  CONTENT_MODEL_BLUEPRINT = 'Content Model Blueprint',
  DESIGN_SYSTEM_BLUEPRINT = 'Design System Blueprint',
  SITESPEC = 'SiteSpec',
  CHANGE_PROPOSAL = 'Change Proposal'
}

export enum FeedbackType {
  COMMENT = 'Comment',
  QUESTION = 'Question',
  APPROVAL_NOTE = 'Approval Note',
  CHANGE_REQUEST = 'Change Request'
}

export enum FeedbackStatus {
  OPEN = 'Open',
  ADDRESSED = 'Addressed',
  RESOLVED = 'Resolved'
}

export enum ApprovalStrategy {
  SINGLE_APPROVAL = 'Single Approval',
  MULTI_APPROVAL = 'Multi Approval',
  MAJORITY_APPROVAL = 'Majority Approval',
  MANDATORY_APPROVER = 'Mandatory Approver'
}

export enum GateType {
  ARCHITECTURE = 'Architecture',
  CONTENT = 'Content',
  DESIGN = 'Design',
  SITESPEC = 'SiteSpec'
}

export enum GateStatus {
  LOCKED = 'Locked',
  PENDING = 'Pending',
  IN_REVIEW = 'In Review',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected'
}

export enum GovernanceEventType {
  REVIEW_REQUESTED = 'Review Requested',
  APPROVAL_REQUIRED = 'Approval Required',
  CHANGES_REQUESTED = 'Changes Requested',
  APPROVAL_GRANTED = 'Approval Granted',
  PROPOSAL_REJECTED = 'Proposal Rejected',
  APPROVAL_INVALIDATED = 'Approval Invalidated',
  WORKFLOW_COMPLETED = 'Workflow Completed'
}

