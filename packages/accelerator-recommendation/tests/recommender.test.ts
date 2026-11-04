import { describe, it, expect } from 'vitest';
import { RecommendationEngine } from '../src/recommender.js';
import { BUILTIN_ACCELERATORS } from '@sitespec/industry-models';

describe('RecommendationEngine (US5)', () => {
  it('correctly ranks Veterinary Clinic accelerator first for animal hospital profile', async () => {
    const engine = new RecommendationEngine();

    const profile = {
      companyName: 'Whiskers & Paws Animal Care',
      industry: 'veterinary',
      description: 'Comprehensive animal hospital providing urgent surgical care, wellness examinations, and puppy vaccinations',
      primaryGoals: ['Online appointments', 'Emergency triage call routing'],
      targetAudience: ['Pet owners', 'Dog and cat caretakers']
    };

    const results = await engine.recommend(profile, BUILTIN_ACCELERATORS);

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].acceleratorId).toBe('core:veterinary-clinic');
    expect(results[0].confidence).toBeGreaterThanOrEqual(0.6);
    expect(results[0].reasons.some(r => r.includes('veterinary'))).toBe(true);
    expect(results[0].expectedBenefits.length).toBeGreaterThan(0);
    expect(results[0].suggestedModularAddons).toBeDefined();
  });

  it('correctly ranks Law Firm accelerator for litigation practice profile', async () => {
    const engine = new RecommendationEngine();

    const profile = {
      companyName: 'Vanguard Legal Partners',
      industry: 'legal',
      description: 'Corporate litigation defense and intellectual property dispute trial attorneys',
      primaryGoals: ['Attorney bio downloads', 'Confidential consultation inquiries']
    };

    const results = await engine.recommend(profile, BUILTIN_ACCELERATORS);
    expect(results[0].acceleratorId).toBe('core:law-firm');
  });
});

