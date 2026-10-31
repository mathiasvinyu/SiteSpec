import type { BlueprintBundle } from '../types/bundle.js';
import type { ValidationDiagnostic } from '../types/diagnostics.js';

export function validateTokenReferences(bundle: any): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];
  const tokens = bundle.designSystemBlueprint?.tokens;

  // Verify basic essential tokens exist
  if (!tokens?.colors?.palette?.primary?.base) {
    diagnostics.push({
      code: 'ERR_MISSING_PRIMARY_COLOR_TOKEN',
      severity: 'error',
      message: 'DesignSystemBlueprint is missing required token: colors.palette.primary.base',
      sourceBlueprint: 'design',
      path: 'tokens.colors.palette.primary.base',
      remediation: 'Define a primary base color in DesignSystemBlueprint tokens',
    });
  }

  const typography = tokens?.typography?.fontFamilies;
  if (!typography?.heading && !typography?.display) {
    diagnostics.push({
      code: 'ERR_MISSING_TYPOGRAPHY_TOKEN',
      severity: 'error',
      message: 'DesignSystemBlueprint is missing required token: typography.fontFamilies.heading/display',
      sourceBlueprint: 'design',
      path: 'tokens.typography.fontFamilies',
      remediation: 'Define display/heading typography font family in DesignSystemBlueprint tokens',
    });
  }

  return diagnostics;
}
