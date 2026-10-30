import { describe, it, expect } from 'vitest';
import { ProfileExtractor } from '../../src/engine/profile-extractor';
import { MockAIProvider } from '../../src/providers/mock-ai-provider';
import validFixture from '../fixtures/wealth-management-profile.json';
import { SAMPLE_INITIAL_DESCRIPTION } from '../fixtures/sample-conversations';

describe('ProfileExtractor', () => {
  it('extracts a structured BusinessProfile from raw narrative description', async () => {
    const mockProvider = new MockAIProvider(validFixture);
    const extractor = new ProfileExtractor(mockProvider);

    const result = await extractor.extract({
      businessDescription: SAMPLE_INITIAL_DESCRIPTION
    });

    expect(result.profile).toBeDefined();
    expect(result.profile.overview.name).toBe('Veridian Peak Advisory');
    expect(result.profile.offerings.services.length).toBeGreaterThan(0);
    expect(result.confidence.overallScore).toBeGreaterThan(0);
  });
});

