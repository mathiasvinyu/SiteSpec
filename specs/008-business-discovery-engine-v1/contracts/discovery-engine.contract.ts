import { ZodType } from 'zod';
import {
  BusinessProfile,
  DiscoverySession,
  DiscoveryQuestion,
  ConfidenceReport,
  DiscoveryStage
} from '../data-model';

/**
 * Provider-agnostic interface for AI completions with structured output guarantees.
 * Must be implemented without direct coupling to vendor SDKs.
 */
export interface AICompletionProvider {
  /**
   * Generates a structured JSON object conforming to a Zod schema.
   */
  generateStructured<T>(options: {
    systemPrompt: string;
    userPrompt: string;
    schema: ZodType<T>;
    temperature?: number;
  }): Promise<T>;
}

/**
 * Extraction input containing unstructured narrative or staged turn text.
 */
export interface ExtractProfileInput {
  businessDescription: string;
  existingProfile?: Partial<BusinessProfile>;
  currentStage?: DiscoveryStage;
}

/**
 * Engine service responsible for extracting structured business profiles from natural language.
 */
export interface ProfileExtractorService {
  extract(input: ExtractProfileInput): Promise<{
    profile: BusinessProfile;
    extractedFields: string[];
    confidence: ConfidenceReport;
  }>;
}

/**
 * Engine service responsible for evaluating profile completeness and assumption validity.
 */
export interface ConfidenceEvaluatorService {
  evaluate(profile: BusinessProfile): ConfidenceReport;
}

/**
 * Engine service responsible for generating targeted, non-repetitive clarification questions.
 */
export interface QuestionGeneratorService {
  generateQuestions(options: {
    profile: BusinessProfile;
    report: ConfidenceReport;
    maxQuestions?: number; // defaults to 3
    stage?: DiscoveryStage;
  }): Promise<DiscoveryQuestion[]>;
}

/**
 * Manager handling human review, direct field mutations, and final approval sign-off.
 */
export interface ProfileReviewManagerService {
  updateField<T>(
    profile: BusinessProfile,
    fieldPath: string,
    value: T,
    reviewerId: string
  ): BusinessProfile;

  verifyAssumption(
    profile: BusinessProfile,
    assumptionId: string,
    accepted: boolean,
    reviewerId: string
  ): BusinessProfile;

  canApprove(profile: BusinessProfile): {
    canApprove: boolean;
    blockingReasons: string[];
  };

  approve(
    profile: BusinessProfile,
    approval: {
      approvedBy: string;
      notes?: string;
    }
  ): BusinessProfile;
}

/**
 * Orchestrator coordinating the end-to-end multi-turn discovery session.
 */
export interface DiscoveryEngineService {
  startSession(initialDescription: string): Promise<DiscoverySession>;
  processTurn(sessionId: string, userResponse: string): Promise<DiscoverySession>;
  getSession(sessionId: string): Promise<DiscoverySession | null>;
  getReviewManager(): ProfileReviewManagerService;
}

