import type { BlueprintBundle } from '../types/bundle.js';
import type { ValidationDiagnostic } from '../types/diagnostics.js';

export function validateRouteCollisions(bundle: any): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];
  const seenPaths = new Map<string, string>();
  const validPageIds = new Set<string>();

  for (const page of bundle.architectureBlueprint?.pages || []) {
    validPageIds.add(page.id);
    const path = page.path || (page.slug ? `/${page.slug}` : '/');

    if (seenPaths.has(path)) {
      diagnostics.push({
        code: 'ERR_ROUTE_COLLISION',
        severity: 'error',
        message: `Route path collision: '${path}' is declared by multiple pages (e.g. '${seenPaths.get(path)}' and '${page.id}')`,
        sourceBlueprint: 'architecture',
        path: `pages[id=${page.id}].path`,
        remediation: `Change the slug or path of page '${page.id}' to be unique`,
      });
    } else {
      seenPaths.set(path, page.id);
    }
  }

  // Validate navigation targets
  const items = bundle.architectureBlueprint?.navigation?.primary?.items || [];
  for (const item of items) {
    const targetPageId = item.targetPageId || item.targetId;
    if (targetPageId && !validPageIds.has(targetPageId)) {
      diagnostics.push({
        code: 'ERR_INVALID_NAV_TARGET',
        severity: 'error',
        message: `Navigation item '${item.id}' targets pageId '${targetPageId}' which does not exist in the architecture blueprint`,
        sourceBlueprint: 'architecture',
        path: `navigation.primary.items[id=${item.id}].targetId`,
        remediation: `Update navigation targetId to point to an existing page in architectureBlueprint.pages`,
      });
    }
  }

  return diagnostics;
}
