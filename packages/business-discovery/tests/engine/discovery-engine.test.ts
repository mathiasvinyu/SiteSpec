import { describe, it, expect } from 'vitest';
import { DiscoveryEngine } from '../../src/engine/discovery-engine';
import { MockAIProvider } from '../../src/providers/mock-ai-provider';
import validFixture from '../fixtures/wealth-management-profile.json';
import {
  SAMPLE_INITIAL_DESCRIPTION,
  SAMPLE_STAGE2_AUDIENCE_REPLY
} from '../fixtures/sample-conversations';

describe('DiscoveryEngine Multi-Turn Workflow', () => {
  it('orchestrates progressive discovery stages and processes follow-up answers', async () => {
    const mockProvider = new MockAIProvider(validFixture);
    const engine = new DiscoveryEngine({ provider: mockProvider });

    // Step 1: Start session
    const session = await engine.startSession(SAMPLE_INITIAL_DESCRIPTION);
    expect(session.id).toBeDefined();
    expect(session.currentStage).toBe('business_basics');
    expect(session.profile.overview.name).toBe('Veridian Peak Advisory');

    // Step 2: Progress turn
    const updatedSession = await engine.processTurn(session.id, SAMPLE_STAGE2_AUDIENCE_REPLY);
    expect(updatedSession.messages.length).toBeGreaterThanOrEqual(2);
    expect(updatedSession.currentStage).toBe('audience');
  });
});

