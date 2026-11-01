import type { SemanticChange, ChangeSet } from '@sitespec/change-analysis';
import type { ImpactItem, ImpactRule } from '../types.js';

export const businessTraceabilityImpactRule: ImpactRule = {
  id: 'rule_business_traceability',
  name: 'Business Objective Traceability Impact',
  appliesTo: (change: SemanticChange) => change.category === 'BUSINESS_OBJECTIVE',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    return [{
      id: `impact_biz_trace_${change.identifier}`,
      sourceChangeId: change.id,
      target: 'BUSINESS_TRACEABILITY',
      severity: 'MINOR',
      title: `Strategic Alignment Delta: ${change.label}`,
      description: `Changes to business objective '${change.identifier}' influence page journeys and feature prioritization.`,
      recommendedAction: 'Audit Information Architecture alignment against updated business goals.',
      breaking: false
    }];
  }
};

