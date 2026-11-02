import {
  TimelineMilestone,
  TimelineFilter,
  DecisionProvenance,
  MilestoneComparison
} from '../data-model';

/**
 * Service orchestrating milestone aggregation and timeline querying
 */
export interface ITimelineAggregator {
  getTimeline(filter?: TimelineFilter): Promise<TimelineMilestone[]>;
  getMilestoneById(milestoneId: string): Promise<TimelineMilestone | null>;
  reconstructSnapshot(milestoneId: string): Promise<Record<string, unknown> | null>;
}

/**
 * Service analyzing decision provenance and attribution for specific schema elements
 */
export interface IDecisionProvenanceService {
  getProvenanceForElement(elementPath: string): Promise<DecisionProvenance | null>;
  listElementModifications(elementPath: string): Promise<TimelineMilestone[]>;
}

/**
 * Service comparing two arbitrary milestones on the timeline
 */
export interface IMilestoneComparator {
  compareMilestones(sourceMilestoneId: string, targetMilestoneId: string): Promise<MilestoneComparison>;
}

/**
 * Renderer producing interactive HTML timeline views
 */
export interface ITimelineVisualizer {
  renderTimelineHtml(milestones: TimelineMilestone[], activeMilestoneId?: string): string;
  renderProvenanceCardHtml(provenance: DecisionProvenance): string;
  renderComparisonHtml(comparison: MilestoneComparison): string;
}

