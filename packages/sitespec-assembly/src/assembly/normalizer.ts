/**
 * Deterministically sorts collections and normalizes structure for canonical SiteSpec compliance.
 */
export function normalizeSiteSpec(spec: any): any {
  if (!spec) return spec;

  // 1. Sort pages by path
  if (Array.isArray(spec.pages)) {
    spec.pages.sort((a: any, b: any) => (a.path || '').localeCompare(b.path || ''));
  }

  // 2. Sort entities by name
  if (spec.contentModel && Array.isArray(spec.contentModel.entities)) {
    spec.contentModel.entities.sort((a: any, b: any) => (a.name || '').localeCompare(b.name || ''));
  }

  // 3. Sort taxonomies by name
  if (spec.contentModel && Array.isArray(spec.contentModel.taxonomies)) {
    spec.contentModel.taxonomies.sort((a: any, b: any) => (a.name || '').localeCompare(b.name || ''));
  }

  // 4. Sort navigation items by order
  if (spec.navigation) {
    for (const menu of Object.values(spec.navigation) as any[]) {
      if (menu && Array.isArray(menu.items)) {
        menu.items.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
      }
    }
  }

  return spec;
}

