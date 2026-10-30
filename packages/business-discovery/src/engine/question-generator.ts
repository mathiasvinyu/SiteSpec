import { z } from 'zod';
import { AICompletionProvider } from '../providers/ai-provider.interface.js';
import { BusinessProfile, ConfidenceReport } from '../types/business-profile.js';
import { DiscoveryQuestion, DiscoveryStage } from '../types/discovery-session.js';
import { DiscoveryQuestionSchema } from '../schemas/discovery-session.schema.js';
import {
  QUESTION_GENERATION_SYSTEM_PROMPT,
  createQuestionUserPrompt
} from '../prompts/question-generation.prompts.js';

export interface GenerateQuestionsOptions {
  profile: BusinessProfile;
  report: ConfidenceReport;
  maxQuestions?: number;
  stage?: DiscoveryStage;
}

const QuestionListSchema = z.object({
  questions: z.array(DiscoveryQuestionSchema)
});

export class QuestionGenerator {
  constructor(private readonly aiProvider: AICompletionProvider) {}

  async generateQuestions(options: GenerateQuestionsOptions): Promise<DiscoveryQuestion[]> {
    const max = options.maxQuestions ?? 3;

    // Fast-path: If report has no missing information, return empty or refinement prompt
    if (options.report.missingInformation.length === 0) {
      return [];
    }

    // Try AI generation with fallback to deterministic questions if AI unavailable/mocked
    try {
      const userPrompt = createQuestionUserPrompt(
        JSON.stringify(options.profile.overview),
        JSON.stringify(options.report.missingInformation),
        max
      );

      const result = await this.aiProvider.generateStructured({
        systemPrompt: QUESTION_GENERATION_SYSTEM_PROMPT,
        userPrompt,
        schema: QuestionListSchema,
        temperature: 0.2
      });

      return result.questions.slice(0, max);
    } catch {
      // Deterministic fallback based on highest priority gaps
      const prioritized = [...options.report.missingInformation].sort((a, b) => {
        if (a.importance === 'critical' && b.importance !== 'critical') return -1;
        if (a.importance !== 'critical' && b.importance === 'critical') return 1;
        return 0;
      });

      return prioritized.slice(0, max).map((gap, index) => ({
        id: `q-gen-${index + 1}`,
        stage: options.stage || 'business_basics',
        targetSection: gap.section as keyof BusinessProfile,
        targetField: gap.field,
        question: `Could you tell us more about your ${gap.field.replace('.', ' ')}? (${gap.impactDescription})`,
        rationale: gap.impactDescription,
        importance: gap.importance === 'critical' ? 'critical' : 'recommended'
      }));
    }
  }
}

