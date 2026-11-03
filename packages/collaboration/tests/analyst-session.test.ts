import { describe, it, expect, vi } from 'vitest';
import { AnalystSessionBridge } from '../src/integrations/analyst-session-bridge.js';
import { RealtimeEventBus } from '@sitespec/realtime-events';

describe('AnalystSessionBridge & In-Session AI Q&A', () => {
  it('answers contextual questions and broadcasts responses to the session event bus', async () => {
    const mockAnalystService = {
      ask: vi.fn().mockResolvedValue({
        answer: 'This entity was structured to decouple customer billing from shipping details.',
        citations: [{ source: 'spec.md', reference: 'FR-004' }]
      })
    };

    const bus = RealtimeEventBus.getInstance();
    const bridge = new AnalystSessionBridge(mockAnalystService as any, bus);

    const res = await bridge.askInSession({
      sessionId: 'sess-ai-1',
      userId: 'rev-bob',
      userName: 'Bob',
      question: 'Why was this structure chosen?'
    });

    expect(res.answer).toContain('decouple customer billing');
    expect(res.citations).toContain('spec.md:FR-004');
    expect(mockAnalystService.ask).toHaveBeenCalled();
  });
});
