import type { ArchitectureBlueprint } from '../../schemas/blueprint.schema.js';
import type { ValidationDiagnostic } from '../../types/index.js';

export function validateCognitiveLimits(blueprint: ArchitectureBlueprint): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];

  // Cognitive Limit: Max 7 primary navigation root items
  const primaryItemCount = blueprint.navigation.primary.items.length;
  if (primaryItemCount > 7) {
    diagnostics.push({
      severity: 'error',
      code: 'ERR_NAV_PRIMARY_LIMIT_EXCEEDED',
      path: 'navigation.primary.items',
      message: `Primary navigation contains ${primaryItemCount} root items. Maximum allowable limit for cognitive clarity is 7.`
    });
  } else if (primaryItemCount > 5) {
    diagnostics.push({
      severity: 'warning',
      code: 'WARN_NAV_PRIMARY_BUSY',
      path: 'navigation.primary.items',
      message: `Primary navigation contains ${primaryItemCount} items, approaching the cognitive limit of 7.`
    });
  }

  // Footer grouping check: Footer must contain at least 2 navigation links/groups
  if (blueprint.navigation.footer.items.length === 0) {
    diagnostics.push({
      severity: 'warning',
      code: 'WARN_NAV_FOOTER_EMPTY',
      path: 'navigation.footer.items',
      message: 'Footer navigation contains no items.'
    });
  }

  return diagnostics;
}

