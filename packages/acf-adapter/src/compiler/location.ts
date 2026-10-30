import type { CanonicalLocationRule } from '../types/canonical.js';
import type { AcfJsonFieldGroup } from '../types/acf.js';

/**
 * Builds ACF location rule array for an entity post type.
 */
export function buildLocationRules(
  entitySlug: string,
  extraRules?: CanonicalLocationRule[][]
): AcfJsonFieldGroup['location'] {
  const baseRule = [
    {
      param: 'post_type',
      operator: '==',
      value: entitySlug,
    },
  ];

  if (!extraRules || extraRules.length === 0) {
    return [baseRule];
  }

  // Combine base rule with any extra rule sets
  return extraRules.map((group) =>
    group.map((rule) => ({
      param: rule.param,
      operator: rule.operator,
      value: rule.value,
    }))
  );
}

