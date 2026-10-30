import { ZodType, ZodTypeDef } from 'zod';

export interface GenerateStructuredOptions<TOutput, TInput = unknown> {
  systemPrompt: string;
  userPrompt: string;
  schema: ZodType<TOutput, ZodTypeDef, TInput>;
  temperature?: number;
}

export interface AICompletionProvider {
  /**
   * Generates a structured JSON object strictly conforming to a Zod schema.
   */
  generateStructured<TOutput, TInput = unknown>(
    options: GenerateStructuredOptions<TOutput, TInput>
  ): Promise<TOutput>;
}

