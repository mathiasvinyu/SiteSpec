import type { BlueprintBundle } from '../types/bundle.js';
import type { ValidationDiagnostic } from '../types/diagnostics.js';

export function validateEntityReferences(bundle: any): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];
  const entities = bundle.contentModelBlueprint?.entities || [];
  const definedEntityNames = new Set(
    entities.map((e: any) => e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
  );

  for (const page of bundle.architectureBlueprint?.pages || []) {
    for (const section of page.sectionPlans || []) {
      const binding = (section as any).dataBinding || section.ctaBinding;
      if (binding?.contentType) {
        const targetType = binding.contentType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (!definedEntityNames.has(targetType)) {
          diagnostics.push({
            code: 'ERR_DANGLING_ENTITY_REF',
            severity: 'error',
            message: `Section '${section.id}' on page '${page.id}' binds unknown contentType '${binding.contentType}' which is not defined in ContentModelBlueprint`,
            sourceBlueprint: 'architecture',
            path: `pages[id=${page.id}].sections[id=${section.id}].dataBinding.contentType`,
            remediation: `Add entity '${binding.contentType}' to ContentModelBlueprint or rebind the section to an existing entity`,
          });
        }
      }
    }
  }

  return diagnostics;
}
