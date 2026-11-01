import type { ChangeSet } from '@sitespec/change-analysis';
import type { ImpactReport, ImpactItem, ImpactRule, ImpactReportSummary } from './types.js';
import { contentEntityImpactRule, contentFieldImpactRule } from './rules/content-impact-rules.js';
import { architecturePageImpactRule, architectureNavigationImpactRule } from './rules/architecture-impact-rules.js';
import { designTokenImpactRule } from './rules/design-impact-rules.js';
import { businessTraceabilityImpactRule } from './rules/business-impact-rules.js';

export class ImpactAnalyzer {
  private rules: ImpactRule[] = [];

  constructor() {
    this.registerRule(contentEntityImpactRule);
    this.registerRule(contentFieldImpactRule);
    this.registerRule(architecturePageImpactRule);
    this.registerRule(architectureNavigationImpactRule);
    this.registerRule(designTokenImpactRule);
    this.registerRule(businessTraceabilityImpactRule);
  }

  registerRule(rule: ImpactRule): void {
    this.rules.push(rule);
  }

  analyze(changeSet: ChangeSet): ImpactReport {
    const allImpacts: ImpactItem[] = [];

    for (const change of changeSet.changes) {
      for (const rule of this.rules) {
        if (rule.appliesTo(change)) {
          const items = rule.evaluate(change, changeSet);
          allImpacts.push(...items);
        }
      }
    }

    const summary: ImpactReportSummary = {
      criticalCount: 0,
      majorCount: 0,
      minorCount: 0,
      infoCount: 0,
      hasBreakingChanges: false
    };

    for (const item of allImpacts) {
      if (item.severity === 'CRITICAL') summary.criticalCount++;
      else if (item.severity === 'MAJOR') summary.majorCount++;
      else if (item.severity === 'MINOR') summary.minorCount++;
      else if (item.severity === 'INFO') summary.infoCount++;

      if (item.breaking) {
        summary.hasBreakingChanges = true;
      }
    }

    return {
      items: allImpacts,
      summary
    };
  }
}

