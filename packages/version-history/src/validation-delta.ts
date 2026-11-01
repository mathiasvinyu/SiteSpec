import type { ValidationDelta, ValidationIssueRef } from './types.js';

export class ValidationDeltaTracker {
  computeDelta(
    sourceIssues: ValidationIssueRef[] = [],
    targetIssues: ValidationIssueRef[] = []
  ): ValidationDelta {
    const issueKey = (i: ValidationIssueRef) => `${i.ruleId}_${i.severity}_${i.path || ''}`;

    const srcMap = new Map(sourceIssues.map(i => [issueKey(i), i]));
    const tgtMap = new Map(targetIssues.map(i => [issueKey(i), i]));

    const resolvedIssues: ValidationIssueRef[] = [];
    const introducedIssues: ValidationIssueRef[] = [];
    const persistentIssues: ValidationIssueRef[] = [];

    for (const [key, issue] of srcMap.entries()) {
      if (!tgtMap.has(key)) {
        resolvedIssues.push(issue);
      } else {
        persistentIssues.push(issue);
      }
    }

    for (const [key, issue] of tgtMap.entries()) {
      if (!srcMap.has(key)) {
        introducedIssues.push(issue);
      }
    }

    // Health score: +10 per resolved error, +5 per resolved warning, -15 per new error, -5 per new warning
    let score = 0;
    for (const r of resolvedIssues) {
      score += r.severity === 'ERROR' ? 10 : 5;
    }
    for (const i of introducedIssues) {
      score -= i.severity === 'ERROR' ? 15 : 5;
    }

    return {
      sourceIssues,
      targetIssues,
      resolvedIssues,
      introducedIssues,
      persistentIssues,
      netHealthScore: score
    };
  }
}

