import { classifyIntentHeuristically } from '@sitespec/refinement-prompts';
import type { LLMProvider } from '@sitespec/refinement-prompts';
import type { RefinementRequest, RefinementIntent } from './types.js';
import { detectAmbiguity } from './ambiguity-detector.js';

export interface IntentAnalysisEngineOptions {
  llmProvider?: LLMProvider;
}

export class IntentAnalysisEngine {
  private llmProvider?: LLMProvider;

  constructor(options?: IntentAnalysisEngineOptions) {
    this.llmProvider = options?.llmProvider;
  }

  async analyzeIntent(request: RefinementRequest): Promise<RefinementIntent> {
    // If an external LLM provider is supplied, we would invoke it, then fall back to heuristic
    let heuristic = classifyIntentHeuristically(request.prompt);

    const ambiguity = detectAmbiguity(request.prompt, heuristic.confidence);

    if (ambiguity.isAmbiguous) {
      heuristic.primaryCategory = 'AMBIGUOUS';
      heuristic.confidence = 0.35;
      heuristic.ambiguities = ambiguity.reasons;
      heuristic.suggestedClarifications = ambiguity.suggestions;
    } else if (ambiguity.isOutOfScope) {
      heuristic.primaryCategory = 'OUT_OF_SCOPE';
      heuristic.confidence = 0.95;
      heuristic.ambiguities = ambiguity.reasons;
      heuristic.suggestedClarifications = ambiguity.suggestions;
    }

    const intentId = `intent_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    return {
      id: intentId,
      requestId: request.id,
      primaryCategory: heuristic.primaryCategory,
      secondaryCategories: heuristic.secondaryCategories,
      targetDomains: heuristic.targetDomains,
      confidence: heuristic.confidence,
      summary: heuristic.summary,
      detectedKeywords: heuristic.detectedKeywords,
      ambiguities: heuristic.ambiguities,
      suggestedClarifications: heuristic.suggestedClarifications
    };
  }
}

