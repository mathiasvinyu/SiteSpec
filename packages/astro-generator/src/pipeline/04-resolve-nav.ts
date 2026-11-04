import type { SiteSpec, ResolvedNavigation, ResolvedNavItem, ResolvedNavColumn, ResolvedRoute } from '../types.js';

export function resolveNavigation(spec: SiteSpec, routes: ResolvedRoute[]): ResolvedNavigation {
  const pageRouteMap = new Map<string, string>();
  for (const r of routes) {
    pageRouteMap.set(r.pageId, r.canonicalPath);
  }

  const mapItem = (item: any): ResolvedNavItem => {
    let url = '/';
    let isExternal = false;

    if (item.targetType === 'externalUrl' || item.externalUrl) {
      url = item.externalUrl || '/';
      isExternal = true;
    } else if (item.pageId) {
      url = pageRouteMap.get(item.pageId) || `/${item.pageId.replace(/^page-/, '')}`;
    }

    return {
      id: item.id || `item-${Math.random().toString(36).substring(2, 8)}`,
      label: item.label || 'Link',
      url,
      isExternal,
      children: item.children ? item.children.map(mapItem) : undefined
    };
  };

  const navList = spec.navigation || [];
  const primaryHeaderSpec = navList.find((n: any) => n.placement === 'primaryHeader');
  const footerSpec = navList.find((n: any) => n.placement === 'footerColumns' || n.id === 'footer-nav');

  const primaryHeader = primaryHeaderSpec ? primaryHeaderSpec.items.map(mapItem) : [];

  const footerColumns: ResolvedNavColumn[] = [];
  const legalLinks: ResolvedNavItem[] = [];

  if (footerSpec) {
    for (const item of footerSpec.items) {
      if (item.children && item.children.length > 0) {
        footerColumns.push({
          id: item.id,
          title: item.label,
          items: item.children.map(mapItem)
        });
      } else {
        legalLinks.push(mapItem(item));
      }
    }
  }

  return {
    primaryHeader,
    footer: {
      columns: footerColumns,
      legalLinks,
      copyrightNotice: `&copy; ${new Date().getFullYear()} ${spec.site?.name || 'SiteSpec'}. All rights reserved.`
    }
  };
}
