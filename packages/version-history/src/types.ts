export interface ValidationIssueRef {
  ruleId: string;
  message: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  path?: string;
}

export interface ValidationDelta {
  sourceIssues: ValidationIssueRef[];
  targetIssues: ValidationIssueRef[];
  resolvedIssues: ValidationIssueRef[];
  introducedIssues: ValidationIssueRef[];
  persistentIssues: ValidationIssueRef[];
  netHealthScore: number;
}

export interface VersionSnapshot {
  version: string;
  tag?: string;
  createdAt: string;
  author?: string;
  description?: string;
  spec: unknown;
}

export interface VersionTimeline {
  revisions: VersionSnapshot[];
  currentVersion: string;
}

