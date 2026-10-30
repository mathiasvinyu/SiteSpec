import type { ArchitectureBlueprint } from '../../schemas/blueprint.schema.js';
import type { ValidationDiagnostic } from '../../types/index.js';

export function validateHierarchyRules(blueprint: ArchitectureBlueprint): ValidationDiagnostic[] {
  const diagnostics: ValidationDiagnostic[] = [];

  // 1. Exactly one home page with archetype 'home' and path '/'
  const homePages = blueprint.pages.filter(p => p.archetype === 'home' || p.path === '/');
  if (homePages.length === 0) {
    diagnostics.push({
      severity: 'error',
      code: 'ERR_HIERARCHY_NO_HOME_PAGE',
      path: 'pages',
      message: "Blueprint must contain exactly one home page with archetype 'home' and path '/'."
    });
  } else if (homePages.length > 1) {
    diagnostics.push({
      severity: 'error',
      code: 'ERR_HIERARCHY_MULTIPLE_HOME_PAGES',
      path: 'pages',
      message: `Multiple home pages detected (${homePages.map(p => p.id).join(', ')}). Exactly one is permitted.`
    });
  } else {
    const singleHome = homePages[0];
    if (singleHome.archetype !== 'home' || singleHome.path !== '/') {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_HIERARCHY_INVALID_HOME_CONFIG',
        path: `pages[${blueprint.pages.indexOf(singleHome)}]`,
        message: "Home page must have archetype 'home' and path '/'."
      });
    }
  }

  // 2. Unique Page IDs and Unique Slugs / Paths
  const pageIds = new Set<string>();
  const pagePaths = new Set<string>();

  blueprint.pages.forEach((page, index) => {
    if (pageIds.has(page.id)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_HIERARCHY_DUPLICATE_PAGE_ID',
        path: `pages[${index}].id`,
        message: `Duplicate page id '${page.id}' detected.`
      });
    }
    pageIds.add(page.id);

    if (pagePaths.has(page.path)) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_HIERARCHY_DUPLICATE_PATH',
        path: `pages[${index}].path`,
        message: `Duplicate page path '${page.path}' detected.`
      });
    }
    pagePaths.add(page.path);
  });

  // 3. Hierarchical Cycle Detection
  const pageMap = new Map(blueprint.pages.map(p => [p.id, p]));
  for (const page of blueprint.pages) {
    const visited = new Set<string>();
    let current: typeof page | undefined = page;

    while (current && current.parentPageId) {
      if (visited.has(current.id)) {
        diagnostics.push({
          severity: 'error',
          code: 'ERR_HIERARCHY_CYCLE_DETECTED',
          path: `pages.${page.id}.parentPageId`,
          message: `Hierarchical cycle detected involving page '${page.id}'.`
        });
        break;
      }
      visited.add(current.id);
      current = pageMap.get(current.parentPageId);
    }
  }

  return diagnostics;
}

