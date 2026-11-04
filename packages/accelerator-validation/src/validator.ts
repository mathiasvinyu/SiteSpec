import { Accelerator, ValidationResult, ValidationDiagnostic } from '@sitespec/accelerator-framework';
import { AcceleratorSchema } from './schemas.js';

export function validateAccelerator(data: unknown): ValidationResult {
  const diagnostics: ValidationDiagnostic[] = [];

  const parseResult = AcceleratorSchema.safeParse(data);
  if (!parseResult.success) {
    for (const error of parseResult.error.issues) {
      diagnostics.push({
        path: error.path.join('.') || 'root',
        message: error.message,
        severity: 'error'
      });
    }
    return {
      valid: false,
      diagnostics
    };
  }

  const accelerator = parseResult.data as Accelerator;

  // Semantic Validation: Cross-entity relationship references
  const entityIds = new Set(accelerator.content.entities.map(e => e.id));
  for (const rel of accelerator.content.relationships) {
    if (!entityIds.has(rel.fromEntityId)) {
      diagnostics.push({
        path: `content.relationships.${rel.fromEntityId}`,
        message: `Relationship references non-existent fromEntityId '${rel.fromEntityId}'`,
        severity: 'error'
      });
    }
    if (!entityIds.has(rel.toEntityId)) {
      diagnostics.push({
        path: `content.relationships.${rel.toEntityId}`,
        message: `Relationship references non-existent toEntityId '${rel.toEntityId}'`,
        severity: 'error'
      });
    }
  }

  // Semantic Validation: Navigation items reference declared page slugs
  const pageSlugs = new Set(accelerator.architecture.pages.map(p => p.slug));
  function checkNavItems(items: typeof accelerator.architecture.navigation[0]['items'], navLocation: string) {
    for (const item of items) {
      if (item.pageSlug && !pageSlugs.has(item.pageSlug)) {
        diagnostics.push({
          path: `architecture.navigation.${navLocation}`,
          message: `Navigation item '${item.label}' references undeclared pageSlug '${item.pageSlug}'`,
          severity: 'warning'
        });
      }
      if (item.children) {
        checkNavItems(item.children, navLocation);
      }
    }
  }

  for (const nav of accelerator.architecture.navigation) {
    checkNavItems(nav.items, nav.location);
  }

  const hasErrors = diagnostics.some(d => d.severity === 'error');
  return {
    valid: !hasErrors,
    diagnostics
  };
}

