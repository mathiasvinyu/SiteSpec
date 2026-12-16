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
      ...(item.emphasis === 'primaryButton' ? { isPrimaryButton: true } : {}),
      children: item.children ? item.children.map(mapItem) : undefined
    };
  };

  const navList = spec.navigation || [];
  const primaryHeaderSpec = navList.find((n: any) => n.placement === 'primaryHeader');
  const footerSpec = navList.find((n: any) => n.placement === 'footerColumns' || n.id === 'footer-nav');
  const legalFooterSpec = navList.find((n: any) => n.placement === 'legalFooter');

  const primaryHeader = primaryHeaderSpec ? primaryHeaderSpec.items.map(mapItem) : [];
  const seenUrls = new Set(primaryHeader.map((i) => i.url));
  for (const page of spec.pages || []) {
    const p: any = page;
    const explicitlyIncluded = p.inNav === true || p.inPrimaryNav === true || p.includeInNav === true;
    const fallbackInclude = primaryHeader.length === 0 && p.inNav !== false && !/privacy|terms|legal|404/i.test(String(p.id || p.slug || ''));
    if (explicitlyIncluded || fallbackInclude) {
      const url = pageRouteMap.get(p.id) || (p.path || `/${String(p.slug || p.id || '').replace(/^\/+/, '')}`);
      if (!seenUrls.has(url)) {
        seenUrls.add(url);
        primaryHeader.push({
          id: `nav-${p.id}`,
          label: p.navLabel || p.title || p.id,
          url,
          isExternal: false
        });
      }
    }
  }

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

  if (legalFooterSpec && Array.isArray(legalFooterSpec.items)) {
    for (const item of legalFooterSpec.items) {
      const mapped = mapItem(item);
      if (!legalLinks.some((l) => l.url === mapped.url)) legalLinks.push(mapped);
    }
  }

  const brandName = spec.business?.brandName || spec.site?.name || 'Website';
  const tagline = spec.site?.tagline || '';

  return {
    brandName,
    tagline,
    primaryHeader,
    footer: {
      columns: footerColumns,
      legalLinks,
      copyrightNotice: `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`
    }
  };
}
