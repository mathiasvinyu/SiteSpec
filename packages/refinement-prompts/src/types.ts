export interface PromptMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface PromptOptions {
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'json' | 'text';
}

export interface LLMProvider {
  name: string;
  completePrompt(prompt: string | PromptMessage[], options?: PromptOptions): Promise<string>;
}

