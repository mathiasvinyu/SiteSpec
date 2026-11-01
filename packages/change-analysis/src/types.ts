import { z } from 'zod';

export type ChangeClassificationType = 
  | 'ADDED'
  | 'REMOVED'
  | 'MODIFIED'
  | 'MOVED'
  | 'RENAMED';

export type ChangeCategory =
  | 'BUSINESS_OBJECTIVE'
  | 'BUSINESS_AUDIENCE'
  | 'BUSINESS_FEATURE'
  | 'ARCHITECTURE_PAGE'
  | 'ARCHITECTURE_NAVIGATION'
  | 'ARCHITECTURE_JOURNEY'
  | 'CONTENT_ENTITY'
  | 'CONTENT_FIELD'
  | 'CONTENT_RELATIONSHIP'
  | 'DESIGN_TOKEN'
  | 'DESIGN_COMPONENT_GUIDE'
  | 'SITESPEC_METADATA'
  | 'GENERAL_STRUCTURAL';

export interface SemanticChange {
  id: string;
  type: ChangeClassificationType;
  category: ChangeCategory;
  path: string;
  identifier: string;
  label: string;
  oldValue?: unknown;
  newValue?: unknown;
  details?: Record<string, unknown>;
}

export interface ChangeSetStats {
  total: number;
  added: number;
  removed: number;
  modified: number;
  moved: number;
  renamed: number;
}

export interface ChangeSet {
  sourceVersion: string;
  targetVersion: string;
  timestamp: string;
  changes: SemanticChange[];
  stats: ChangeSetStats;
}

export interface RawDiffItem {
  type: 'ADDED' | 'REMOVED' | 'MODIFIED';
  path: string;
  oldValue?: unknown;
  newValue?: unknown;
  key?: string;
}

export interface DiffSummary {
  headline: string;
  executiveSummary: string[];
  keyAdditions: string[];
  keyModifications: string[];
  keyRemovals: string[];
  totalChanges: number;
}

