import { LlmError, type LlmUsage } from "./llm-provider.js";

/**
 * Counts the tokens the assistant uses, and refuses a call that would pass a limit.
 *
 * With a person's own key the limit is optional (a guard against a runaway bill). With a bundled allowance it is the
 * allowance. Either way the numbers shown to the person come from here.
 */
export class TokenLedger {
  private input = 0;
  private output = 0;

  constructor(private limit?: number) {}

  get used(): number {
    return this.input + this.output;
  }

  setLimit(limit: number | undefined): void {
    this.limit = limit && limit > 0 ? limit : undefined;
  }

  /** Throws if spending `estimate` more tokens would pass the limit. */
  assertCanSpend(estimate: number): void {
    if (this.limit !== undefined && this.used + estimate > this.limit) {
      throw new LlmError("BUDGET", `This would use about ${estimate} tokens, and only ${Math.max(0, this.limit - this.used)} of the ${this.limit} allowed are left.`);
    }
  }

  record(usage: LlmUsage): void {
    this.input += Math.max(0, usage.inputTokens);
    this.output += Math.max(0, usage.outputTokens);
  }

  snapshot(): { inputTokens: number; outputTokens: number; used: number; limit?: number; remaining?: number } {
    return {
      inputTokens: this.input,
      outputTokens: this.output,
      used: this.used,
      limit: this.limit,
      remaining: this.limit === undefined ? undefined : Math.max(0, this.limit - this.used)
    };
  }
}

/** A rough size for a prompt, used only to refuse a call that obviously cannot fit the budget. */
export const estimateTokens = (text: string): number => Math.ceil(text.length / 4);
