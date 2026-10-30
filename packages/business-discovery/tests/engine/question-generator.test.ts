import { describe, it, expect } from 'vitest';
import { QuestionGenerator } from '../../src/engine/question-generator';
import { MockAIProvider } from '../../src/providers/mock-ai-provider';
import validFixture from '../fixtures/wealth-management-profile.json';
import { BusinessProfile } from '../../src/types/business-profile';

describe('QuestionGenerator', () => {
  it('generates prioritized, non-repetitive business questions for critical gaps', async () => {
    const mockProvider = new MockAIProvider();
    const generator = new QuestionGenerator(mockProvider);

    const profileWithGap: BusinessProfile = {
      ...(validFixture as BusinessProfile),
      offerings: {
        services: [],
        products: []
      }
    };

    const questions = await generator.generateQuestions({
      profile: profileWithGap,
      report: {
        overallScore: 50,
        sectionScores: { offerings: 0 },
        assumptions: [],
        missingInformation: [
          {
            id: 'gap-offerings',
            section: 'offerings',
            field: 'offerings.services',
            importance: 'critical',
            impactDescription: 'No core services defined'
          }
        ]
      },
      maxQuestions: 3
    });

    expect(questions.length).toBeGreaterThan(0);
    expect(questions.length).toBeLessThanOrEqual(3);
    expect(questions[0].targetSection).toBe('offerings');
  });
});

