import type { SemanticChange, ChangeSet } from '@sitespec/change-analysis';
import type { ImpactItem, ImpactRule } from '../types.js';

export const designTokenImpactRule: ImpactRule = {
  id: 'rule_design_token',
  name: 'Design Token Downstream Impact',
  appliesTo: (change: SemanticChange) => change.category === 'DESIGN_TOKEN',
  evaluate: (change: SemanticChange, _context: ChangeSet): ImpactItem[] => {
    const impacts: ImpactItem[] = [];
    const tokenName = change.identifier;

    impacts.push({
      id: `impact_css_token_${tokenName}`,
      sourceChangeId: change.id,
      target: 'GLOBAL_STYLES_CSS',
      severity: change.type === 'REMOVED' ? 'CRITICAL' : 'MINOR',
      title: `Global CSS Variable: --color-${tokenName}`,
      description: `Token change (${change.oldValue ?? 'none'} → ${change.newValue ?? 'deleted'}) modifies visual rendering across all styled components.`,
      recommendedAction: change.type === 'REMOVED' ? 'Find and replace orphaned CSS variable references.' : 'Verify WCAG AA color contrast ratios.',
      breaking: change.type === 'REMOVED'
    });

    return impacts;
  }
};

