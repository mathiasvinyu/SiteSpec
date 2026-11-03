import { describe, it, expect } from 'vitest';
import { RiskAssessmentAnalyzer } from '../src/analyzers/risk-assessment-analyzer.js';
import path from 'node:path';

describe('RiskAssessmentAnalyzer', () => {
  it('assesses multi-factor project risks', async () => {
    const analyzer = new RiskAssessmentAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot);

    expect(result.overallRiskLevel).toBeDefined();
    expect(result.indicators.length).toBeGreaterThan(0);
    expect(result.summary).toBeDefined();
  });
});

