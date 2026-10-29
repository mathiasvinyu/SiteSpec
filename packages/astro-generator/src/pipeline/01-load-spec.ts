import type { SiteSpecV1 } from '@sitespec/core';
import { validateSiteSpec } from '@sitespec/core';
import type { GenerationDiagnostic, SiteSpec } from '../types.js';

export interface LoadedSpecResult {
  spec: SiteSpec;
  diagnostics: GenerationDiagnostic[];
  isValid: boolean;
}

export function loadAndValidateSpec(specInput: SiteSpec): LoadedSpecResult {
  const diagnostics: GenerationDiagnostic[] = [];
  const validation = validateSiteSpec(specInput as unknown as Record<string, unknown>);

  if (!validation.valid) {
    for (const err of validation.errors) {
      diagnostics.push({
        level: 'error',
        code: err.code || 'VALIDATION_ERROR',
        message: err.message,
        path: err.path
      });
    }
  }

  if (validation.warnings) {
    for (const warn of validation.warnings) {
      diagnostics.push({
        level: 'warning',
        code: warn.code || 'VALIDATION_WARNING',
        message: warn.message,
        path: warn.path
      });
    }
  }

  return {
    spec: specInput,
    diagnostics,
    isValid: validation.valid
  };
}
