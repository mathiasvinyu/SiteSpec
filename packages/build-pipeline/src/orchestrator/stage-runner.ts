import { StageResult, StageDiagnostic } from '../types.js';

export interface StageContext {
  [key: string]: unknown;
}

export type StageFunction<TInput, TOutput> = (
  input: TInput,
  context: StageContext
) => Promise<{ output: TOutput; diagnostics?: StageDiagnostic[] }>;

export class StageRunner {
  static async runStage<TInput, TOutput>(
    stageName: string,
    fn: StageFunction<TInput, TOutput>,
    input: TInput,
    context: StageContext
  ): Promise<StageResult<TOutput>> {
    const startedAt = new Date().toISOString();
    const startTime = Date.now();
    const diagnostics: StageDiagnostic[] = [];

    try {
      const result = await fn(input, context);
      const durationMs = Date.now() - startTime;
      const completedAt = new Date().toISOString();

      if (result.diagnostics) {
        diagnostics.push(...result.diagnostics);
      }

      const hasError = diagnostics.some((d) => d.level === 'error');

      return {
        stage: stageName,
        status: hasError ? 'failed' : 'succeeded',
        startedAt,
        completedAt,
        durationMs,
        output: result.output,
        diagnostics,
      };
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      const completedAt = new Date().toISOString();
      diagnostics.push({
        level: 'error',
        code: 'STAGE_EXECUTION_ERROR',
        message: err.message || String(err),
      });

      return {
        stage: stageName,
        status: 'failed',
        startedAt,
        completedAt,
        durationMs,
        diagnostics,
      };
    }
  }
}

