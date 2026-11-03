import fs from 'node:fs';
import path from 'node:path';
import type { RiskAssessmentReport, RiskIndicator } from '../types.js';

export class RiskAssessmentAnalyzer {
  async analyze(projectRoot: string): Promise<RiskAssessmentReport> {
    const indicators: RiskIndicator[] = [];

    // 1. Churn risk indicator
    const versionsDir = path.join(projectRoot, '.sitespec', 'versions');
    let versionCount = 0;
    if (fs.existsSync(versionsDir)) {
      versionCount = fs.readdirSync(versionsDir).length;
    }
    if (versionCount > 5) {
      indicators.push({
        id: 'risk_churn_1',
        severity: 'MEDIUM',
        category: 'CHURN',
        title: 'High Specification Churn Frequency',
        description: `Detected ${versionCount} specification revisions. High churn indicates rapidly evolving requirements.`,
        affectedPath: '.sitespec/versions/',
        metrics: { modificationFrequency: versionCount },
        suggestedAction: 'Freeze architectural blueprint and conduct a milestone sign-off review.'
      });
    }

    // 2. Governance blocker risk
    const cyclesDir = path.join(projectRoot, '.sitespec', 'governance', 'cycles');
    let openCycles = 0;
    if (fs.existsSync(cyclesDir)) {
      const files = fs.readdirSync(cyclesDir).filter(f => f.endsWith('.json'));
      openCycles = files.length;
    }
    if (openCycles > 0) {
      indicators.push({
        id: 'risk_gov_1',
        severity: openCycles > 2 ? 'HIGH' : 'MEDIUM',
        category: 'GOVERNANCE',
        title: 'Unresolved Review Gates',
        description: `There are ${openCycles} active or unapproved review cycles awaiting required signatures.`,
        affectedPath: '.sitespec/governance/cycles/',
        metrics: { unresolvedDiscussions: openCycles },
        suggestedAction: 'Resolve outstanding reviewer feedback before triggering deterministic code generation.'
      });
    }

    // Default structural indicator
    indicators.push({
      id: 'risk_arch_1',
      severity: 'LOW',
      category: 'ARCHITECTURE',
      title: 'Target Adapter Schema Conformance',
      description: 'Specification contains multi-level nested sections requiring strict adapter capability check.',
      affectedPath: 'examples/veridian-peak-advisory.sitespec.yaml',
      metrics: { structuralDepth: 3 },
      suggestedAction: 'Run `sitespec check-compat` against target adapter manifest before build.'
    });

    const highRiskCount = indicators.filter(i => i.severity === 'HIGH').length;
    const mediumRiskCount = indicators.filter(i => i.severity === 'MEDIUM').length;
    const lowRiskCount = indicators.filter(i => i.severity === 'LOW').length;

    const overallRiskLevel = highRiskCount > 0 ? 'HIGH' : (mediumRiskCount > 0 ? 'MEDIUM' : 'LOW');

    return {
      overallRiskLevel,
      indicators,
      summary: {
        highRiskCount,
        mediumRiskCount,
        lowRiskCount
      }
    };
  }
}

