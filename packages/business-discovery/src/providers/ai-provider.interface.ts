import { ZodType } from 'zod';

export interface GenerateStructuredOptions<T> {
  systemPrompt: string;
  userPrompt: string;
  schema: ZodType<T>;
  temperature?: number;
}

export interface AICompletionProvider {
  /**
   * Generates a structured JSON object strictly conforming to a Zod schema.
   */
  generateStructured<T>(options: GenerateStructuredOptions<T>): Promise<T>;
}

