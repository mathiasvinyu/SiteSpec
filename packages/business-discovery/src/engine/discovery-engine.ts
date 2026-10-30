import { randomUUID } from 'node:crypto';
import { AICompletionProvider } from '../providers/ai-provider.interface.js';
import { BusinessProfile } from '../types/business-profile.js';
import { DiscoverySession } from '../types/discovery-session.js';
import { ProfileExtractor } from './profile-extractor.js';
import { ConfidenceEvaluator } from './confidence-evaluator.js';
import { QuestionGenerator } from './question-generator.js';
import { ProfileMerger } from './profile-merger.js';
import { DISCOVERY_STAGES } from './stages.js';
import { ProfileReviewManager } from '../review/review-manager.js';

export interface DiscoveryEngineOptions {
  provider: AICompletionProvider;
}

export class DiscoveryEngine {
  private readonly extractor: ProfileExtractor;
  private readonly evaluator: ConfidenceEvaluator;
  private readonly questionGenerator: QuestionGenerator;
  private readonly reviewManager: ProfileReviewManager;
  private readonly sessions = new Map<string, DiscoverySession>();

  constructor(options: DiscoveryEngineOptions) {
    this.extractor = new ProfileExtractor(options.provider);
    this.evaluator = new ConfidenceEvaluator();
    this.questionGenerator = new QuestionGenerator(options.provider);
    this.reviewManager = new ProfileReviewManager(this.evaluator);
  }

  public getReviewManager(): ProfileReviewManager {
    return this.reviewManager;
  }

  async startSession(initialDescription: string): Promise<DiscoverySession> {
    const sessionId = randomUUID();
    const now = new Date().toISOString();

    const extraction = await this.extractor.extract({
      businessDescription: initialDescription
    });

    const evaluatedConfidence = this.evaluator.evaluate(extraction.profile);
    const initialProfile: BusinessProfile = {
      ...extraction.profile,
      id: sessionId,
      metadata: {
        createdAt: now,
        updatedAt: now,
        status: 'draft',
        version: 1
      },
      confidenceReport: evaluatedConfidence
    };

    // Initialize session at business_basics stage
    const session: DiscoverySession = {
      id: sessionId,
      createdAt: now,
      updatedAt: now,
      currentStage: 'business_basics',
      messages: [
        {
          id: randomUUID(),
          role: 'user',
          content: initialDescription,
          timestamp: now
        }
      ],
      profile: initialProfile,
      isComplete: false
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  async processTurn(sessionId: string, userResponse: string): Promise<DiscoverySession> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`DiscoverySession ${sessionId} not found.`);
    }

    const now = new Date().toISOString();
    session.messages.push({
      id: randomUUID(),
      role: 'user',
      content: userResponse,
      timestamp: now
    });

    // Extract additional details from this turn
    const partial = await this.extractor.extract({
      businessDescription: userResponse,
      existingProfile: session.profile
    });

    // Merge into session profile
    session.profile = ProfileMerger.merge(session.profile, partial.profile);
    session.profile.confidenceReport = this.evaluator.evaluate(session.profile);
    session.updatedAt = now;

    this.advanceStageIfNeeded(session);
    return session;
  }

  getSession(sessionId: string): DiscoverySession | null {
    return this.sessions.get(sessionId) || null;
  }

  private advanceStageIfNeeded(session: DiscoverySession): void {
    const current = DISCOVERY_STAGES[session.currentStage];
    if (current && current.nextStage && current.isReadyToAdvance(session.profile)) {
      session.currentStage = current.nextStage;
    }
  }
}
