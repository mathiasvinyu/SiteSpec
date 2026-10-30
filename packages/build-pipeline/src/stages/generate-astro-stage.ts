import * as path from 'node:path';
import { generateAstroSite } from '@sitespec/astro-generator';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { StageDiagnostic } from '../types.js';

export interface GenerateAstroStageInput {
  spec: any;
  targetDir: string;
}

export interface GenerateAstroStageOutput {
  targetDir: string;
  filesGenerated: number;
}

export const runGenerateAstroStage: StageFunction<GenerateAstroStageInput, GenerateAstroStageOutput> = async (
  input
) => {
  const diagnostics: StageDiagnostic[] = [];

  try {
    const res = await generateAstroSite(input.spec, {
      outDir: input.targetDir,
    });

    for (const diag of res.diagnostics || []) {
      diagnostics.push({
        level: diag.level === 'warning' ? 'warn' : 'info',
        code: diag.code || 'ASTRO_GEN_DIAG',
        message: diag.message,
        path: diag.path,
      });
    }

    return {
      output: {
        targetDir: input.targetDir,
        filesGenerated: res.filesWritten.length,
      },
      diagnostics,
    };
  } catch (err: any) {
    diagnostics.push({
      level: 'error',
      code: 'ASTRO_GENERATION_FAILED',
      message: `Astro generator failed: ${err.message}`,
    });

    return {
      output: {
        targetDir: input.targetDir,
        filesGenerated: 0,
      },
      diagnostics,
    };
  }
};
