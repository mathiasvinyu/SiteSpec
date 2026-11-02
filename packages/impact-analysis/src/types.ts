import type { SemanticChange, ChangeSet } from '@sitespec/change-analysis';

export type ImpactSeverity = 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFO';

export type DownstreamTarget =
  | 'ACF_FIELD_GROUP'
  | 'WPGRAPHQL_SCHEMA'
  | 'ASTRO_PAGE_TEMPLATE'
  | 'ASTRO_COMPONENT'
  | 'GLOBAL_STYLES_CSS'
  | 'NAVIGATION_MENU'
  | 'SITEMAP_ROUTING'
  | 'SEO_METADATA'
  | 'BUSINESS_TRACEABILITY';

export interface ImpactItem {
  id: string;
  sourceChangeId: string;
  target: DownstreamTarget;
  severity: ImpactSeverity;
  title: string;
  description: string;
  recommendedAction: string;
  breaking: boolean;
}

export interface ImpactReportSummary {
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  infoCount: number;
  hasBreakingChanges: boolean;
}

export interface ImpactReport {
  items: ImpactItem[];
  summary: ImpactReportSummary;
}

export type BlueprintStatusState = 'UNCHANGED' | 'MODIFIED' | 'ADDED' | 'REMOVED';

export interface BlueprintStatus {
  state: BlueprintStatusState;
  changeCount: number;
  summary: string;
}

export interface BlueprintImpactReport {
  proposalId: string;
  baselineRevisionId: string;
  blueprints: {
    businessProfile: BlueprintStatus;
    architecture: BlueprintStatus;
    contentModel: BlueprintStatus;
    designSystem: BlueprintStatus;
    siteSpec: BlueprintStatus;
  };
  siteSpecDelta: {
    pagesAdded: number;
    pagesModified: number;
    pagesRemoved: number;
    entitiesAdded: number;
    entitiesModified: number;
    entitiesRemoved: number;
    tokensModified: number;
  };
  downstreamImpacts: ImpactItem[];
  hasBreakingChanges: boolean;
}

export interface ImpactRule {
  id: string;
  name: string;
  appliesTo: (change: SemanticChange) => boolean;
  evaluate: (change: SemanticChange, context: ChangeSet) => ImpactItem[];
}

