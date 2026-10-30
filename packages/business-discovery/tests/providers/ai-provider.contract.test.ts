import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { MockAIProvider } from '../../src/providers/mock-ai-provider';

describe('AICompletionProvider Contract', () => {
  it('generates structured data validated against Zod schema', async () => {
    const provider = new MockAIProvider();
    const TestSchema = z.object({
      extractedName: z.string(),
      count: z.number()
    });

    provider.registerHandler((options) => {
      if (options.userPrompt.includes('extract test')) {
        return {
          extractedName: 'Apex Advisory',
          count: 3
        };
      }
      return undefined;
    });

    const result = await provider.generateStructured({
      systemPrompt: 'System instruction',
      userPrompt: 'extract test',
      schema: TestSchema
    });

    expect(result.extractedName).toBe('Apex Advisory');
    expect(result.count).toBe(3);
  });

  it('rejects output that fails schema validation', async () => {
    const provider = new MockAIProvider();
    const TestSchema = z.object({
      requiredEmail: z.string().email()
    });

    provider.registerHandler(() => ({
      requiredEmail: 'not-an-email'
    }));

    await expect(
      provider.generateStructured({
        systemPrompt: 'System',
        userPrompt: 'Prompt',
        schema: TestSchema
      })
    ).rejects.toThrow();
  });
});

