import { describe, it, expect } from 'vitest';
import { ConfidenceEvaluator } from '../../src/engine/confidence-evaluator';
import validFixture from '../fixtures/wealth-management-profile.json';
import { BusinessProfile } from '../../src/types/business-profile';

describe('ConfidenceEvaluator', () => {
  it('evaluates high confidence for complete profiles', () => {
    const evaluator = new ConfidenceEvaluator();
    const report = evaluator.evaluate(validFixture as BusinessProfile);

    expect(report.overallScore).toBeGreaterThanOrEqual(90);
    expect(report.missingInformation.length).toBe(0);
    expect(report.sectionScores['overview']).toBe(100);
  });

  it('detects critical gaps when required elements are missing or empty', () => {
    const evaluator = new ConfidenceEvaluator();
    const incomplete: BusinessProfile = {
      ...(validFixture as BusinessProfile),
      overview: {
        ...(validFixture as BusinessProfile).overview,
        name: ''
      },
      goals: {
        primaryGoal: '',
        secondaryGoals: [],
        leadCapturePreferences: []
      }
    };

    const report = evaluator.evaluate(incomplete);
    expect(report.overallScore).toBeLessThan(70);
    expect(report.missingInformation.some((gap) => gap.importance === 'critical')).toBe(true);
  });
});

