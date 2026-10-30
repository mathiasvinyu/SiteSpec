import { describe, it, expect } from 'vitest';
import { ProfileReviewManager } from '../../src/review/review-manager';
import { ConfidenceEvaluator } from '../../src/engine/confidence-evaluator';
import validFixture from '../fixtures/wealth-management-profile.json';
import { BusinessProfile } from '../../src/types/business-profile';

describe('ProfileReviewManager', () => {
  const evaluator = new ConfidenceEvaluator();
  const manager = new ProfileReviewManager(evaluator);

  it('allows direct field updates and marks status under_review', () => {
    const profile = JSON.parse(JSON.stringify(validFixture)) as BusinessProfile;
    const updated = manager.updateField(
      profile,
      'overview.tagline',
      'Excellence in Fiduciary Wealth Stewardship',
      'user-alex'
    );

    expect(updated.overview.tagline).toBe('Excellence in Fiduciary Wealth Stewardship');
    expect(updated.metadata.status).toBe('under_review');
    expect(updated.metadata.version).toBe(profile.metadata.version + 1);
  });

  it('blocks approval if critical gaps remain', () => {
    const incomplete = JSON.parse(JSON.stringify(validFixture)) as BusinessProfile;
    incomplete.overview.name = '';
    incomplete.confidenceReport = evaluator.evaluate(incomplete);

    const check = manager.canApprove(incomplete);
    expect(check.canApprove).toBe(false);
    expect(check.blockingReasons.length).toBeGreaterThan(0);

    expect(() =>
      manager.approve(incomplete, {
        approvedBy: 'Alex Vance'
      })
    ).toThrow(/Cannot approve profile/);
  });

  it('approves a complete profile and sets approval metadata', () => {
    const complete = JSON.parse(JSON.stringify(validFixture)) as BusinessProfile;
    complete.confidenceReport = evaluator.evaluate(complete);

    const approved = manager.approve(complete, {
      approvedBy: 'Alex Vance',
      notes: 'Verified all offerings and positioning'
    });

    expect(approved.metadata.status).toBe('approved');
    expect(approved.metadata.approval?.approvedBy).toBe('Alex Vance');
    expect(approved.metadata.approval?.approvalNotes).toBe('Verified all offerings and positioning');
  });
});

