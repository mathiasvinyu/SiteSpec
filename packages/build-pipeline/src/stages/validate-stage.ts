import * as fs from 'node:fs';
import * as crypto from 'node:crypto';
import { validateSiteSpec } from '@sitespec/core';
import { StageFunction } from '../orchestrator/stage-runner.js';
import { StageDiagnostic } from '../types.js';

export interface ValidateStageInput {
  specPath: string;
}

export interface ValidateStageOutput {
  spec: any;
  specHash: string;
  specId: string;
}

export const runValidateStage: StageFunction<ValidateStageInput, ValidateStageOutput> = async (
  input
) => {
  if (!fs.existsSync(input.specPath)) {
    throw new Error(`Specification file not found at path: ${input.specPath}`);
  }

  const rawContent = fs.readFileSync(input.specPath, 'utf-8');
  let specJson: any;

  try {
    if (input.specPath.endsWith('.yaml') || input.specPath.endsWith('.yml')) {
      const yaml = await import('yaml');
      specJson = yaml.parse(rawContent);
    } else {
      specJson = JSON.parse(rawContent);
    }
  } catch (err: any) {
    throw new Error(`Invalid syntax in specification: ${err.message}`);
  }

  const validationResult = validateSiteSpec(specJson);
  const diagnostics: StageDiagnostic[] = [];

  for (const error of validationResult.errors || []) {
    diagnostics.push({
      level: 'error',
      code: error.code || 'VALIDATION_ERROR',
      message: error.message,
      path: error.path,
    });
  }

  for (const warning of validationResult.warnings || []) {
    diagnostics.push({
      level: 'warn',
      code: warning.code || 'VALIDATION_WARNING',
      message: warning.message,
      path: warning.path,
    });
  }

  if (!validationResult.valid) {
    return {
      output: {
        spec: specJson,
        specHash: '',
        specId: specJson.site?.id || specJson.id || 'unknown',
      },
      diagnostics,
    };
  }

  const specHash = crypto.createHash('sha256').update(rawContent).digest('hex');
  const specId = specJson.site?.id || specJson.id || 'sitespec-site';

  return {
    output: {
      spec: specJson,
      specHash,
      specId,
    },
    diagnostics,
  };
};
