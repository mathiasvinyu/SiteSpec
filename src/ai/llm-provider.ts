/**
 * The assistant talks to a language model through this one interface, so the Studio does not care whose model it is:
 * a person's own key today, a managed service with bundled tokens later.
 */
export interface LlmRequest {
  system: string;
  prompt: string;
  maxTokens: number;
}

export interface LlmUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface LlmResponse {
  text: string;
  usage: LlmUsage;
  model: string;
}

export interface LlmProvider {
  readonly name: string;
  complete(request: LlmRequest, signal?: AbortSignal): Promise<LlmResponse>;
}

export type LlmErrorCode = "INPUT" | "NO_KEY" | "AUTH" | "RATE_LIMIT" | "REQUEST" | "NETWORK" | "BAD_RESPONSE" | "BUDGET";

export class LlmError extends Error {
  constructor(
    public readonly code: LlmErrorCode,
    message: string
  ) {
    super(message);
  }
}

export interface AnthropicProviderOptions {
  /** Returns the key at call time, so it can come from the environment or be set for the session. */
  getApiKey: () => string | undefined;
  model?: string;
  endpoint?: string;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export const DEFAULT_MODEL = "claude-sonnet-5-5";

/** Calls the Anthropic Messages API with the person's own key. The key is only ever sent to the endpoint. */
export class AnthropicProvider implements LlmProvider {
  readonly name = "anthropic";
  private readonly model: string;
  private readonly endpoint: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(private readonly options: AnthropicProviderOptions) {
    this.model = options.model ?? process.env.SITESPEC_LLM_MODEL ?? DEFAULT_MODEL;
    this.endpoint = options.endpoint ?? "https://api.anthropic.com/v1/messages";
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 90_000;
  }

  async complete(request: LlmRequest, signal?: AbortSignal): Promise<LlmResponse> {
    const key = this.options.getApiKey();
    if (!key) throw new LlmError("NO_KEY", "No API key is set. Add your Anthropic key to use the assistant.");

    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), this.timeoutMs);
    signal?.addEventListener("abort", () => timeout.abort());

    let res: Response;
    try {
      res = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: this.model, max_tokens: request.maxTokens, system: request.system, messages: [{ role: "user", content: request.prompt }] }),
        signal: timeout.signal
      });
    } catch (err) {
      throw new LlmError("NETWORK", timeout.signal.aborted ? "The model took too long to answer." : `Could not reach the model: ${(err as Error).message}`);
    } finally {
      clearTimeout(timer);
    }

    let body: any;
    try {
      body = await res.json();
    } catch {
      throw new LlmError("BAD_RESPONSE", `The model service returned an unreadable response (HTTP ${res.status}).`);
    }

    if (!res.ok) {
      const detail = typeof body?.error?.message === "string" ? body.error.message : `HTTP ${res.status}`;
      if (res.status === 401 || res.status === 403) throw new LlmError("AUTH", "The API key was not accepted.");
      if (res.status === 429) throw new LlmError("RATE_LIMIT", "The model service is rate limiting this key. Try again shortly.");
      throw new LlmError("REQUEST", detail);
    }

    const text = Array.isArray(body?.content) ? body.content.filter((b: any) => b?.type === "text").map((b: any) => String(b.text ?? "")).join("") : "";
    if (!text) throw new LlmError("BAD_RESPONSE", "The model returned no text.");
    return {
      text,
      model: String(body.model ?? this.model),
      usage: { inputTokens: Number(body?.usage?.input_tokens ?? 0), outputTokens: Number(body?.usage?.output_tokens ?? 0) }
    };
  }
}
