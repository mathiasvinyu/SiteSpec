import { AICompletionProvider, GenerateStructuredOptions } from './ai-provider.interface.js';

export type CustomHandler = (options: GenerateStructuredOptions<unknown>) => unknown;

export class MockAIProvider implements AICompletionProvider {
  private customHandlers: CustomHandler[] = [];
  private fallbackFixture: unknown;

  constructor(fallbackFixture?: unknown) {
    this.fallbackFixture = fallbackFixture;
  }

  public registerHandler(handler: CustomHandler): void {
    this.customHandlers.push(handler);
  }

  public setFallbackFixture(fixture: unknown): void {
    this.fallbackFixture = fixture;
  }

  async generateStructured<TOutput, TInput = unknown>(
    options: GenerateStructuredOptions<TOutput, TInput>
  ): Promise<TOutput> {
    for (const handler of this.customHandlers) {
      const result = handler(options as unknown as GenerateStructuredOptions<unknown>);
      if (result !== undefined) {
        return options.schema.parse(result);
      }
    }

    if (this.fallbackFixture !== undefined) {
      return options.schema.parse(this.fallbackFixture);
    }

    throw new Error('MockAIProvider: No matching handler or fallback fixture configured.');
  }
}

