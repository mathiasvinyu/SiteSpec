import { TimelineMilestone } from '../schemas.js';
import { TimelineMilestoneCategory, MilestoneActorType } from '../enums.js';

export interface RawAuditRecord {
  id: string;
  index: number;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  targetVersion: string;
  beforeState?: string;
  afterState?: string;
  rationale?: string;
  elementPath?: string;
  metadata?: Record<string, unknown>;
  previousHash: string;
  entryHash: string;
}

export interface RawCycleRecord {
  id: string;
  targetType: string;
  targetId: string;
  targetVersion: string;
  targetContentHash: string;
  state: string;
  title: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  gates?: any[];
}

export interface RawProposalRecord {
  id: string;
  userPrompt: string;
  timestamp: string;
  author?: string;
  status?: string;
  proposedOperations?: any[];
  impactReport?: any;
}

export interface RawVersionRecord {
  versionId: string;
  timestamp: string;
  author: string;
  summary: string;
  contentHash: string;
  metadata?: Record<string, unknown>;
}
