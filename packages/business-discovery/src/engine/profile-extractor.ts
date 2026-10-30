import { AICompletionProvider } from '../providers/ai-provider.interface.js';
import { BusinessProfile } from '../types/business-profile.js';
import { BusinessProfileSchema } from '../schemas/business-profile.schema.js';
import { EXTRACTION_SYSTEM_PROMPT, createExtractionUserPrompt } from '../prompts/extraction.prompts.js';

export interface ExtractProfileInput {
  businessDescription: string;
  existingProfile?: Partial<BusinessProfile>;
}

export class ProfileExtractor {
  constructor(private readonly aiProvider: AICompletionProvider) {}

  async extract(input: ExtractProfileInput): Promise<{
    profile: BusinessProfile;
    extractedFields: string[];
    confidence: BusinessProfile['confidenceReport'];
  }> {
    const existingSummary = input.existingProfile
      ? JSON.stringify(input.existingProfile, null, 2)
      : undefined;

    const userPrompt = createExtractionUserPrompt(
      input.businessDescription,
      existingSummary
    );

    const profile = await this.aiProvider.generateStructured<BusinessProfile>({
      systemPrompt: EXTRACTION_SYSTEM_PROMPT,
      userPrompt,
      schema: BusinessProfileSchema,
      temperature: 0.1
    });

    const extractedFields = Object.keys(profile).filter(
      (key) => key !== 'id' && key !== 'metadata' && key !== 'confidenceReport'
    );

    return {
      profile,
      extractedFields,
      confidence: profile.confidenceReport
    };
  }
}

