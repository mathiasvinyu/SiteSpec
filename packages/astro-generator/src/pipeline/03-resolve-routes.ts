import type { SiteSpec, ResolvedRoute, ResolvedSection } from '../types.js';
import { resolveLayoutForTemplate } from './05-resolve-layout.js';
import { lookupRegistryComponent } from '../registry/index.js';
import { MockDataGenerator } from '@sitespec/core';

export function resolveRoutes(spec: SiteSpec): ResolvedRoute[] {
  const routes: ResolvedRoute[] = [];
  const siteTitle = spec.site?.name || 'SiteSpec Website';

  // Generate deterministic mock datasets for collections
  const hydration = MockDataGenerator.hydrate(spec as any, {
    seed: spec.metadata?.id || 'sitespec-mock-seed',
    archetype: (spec.site as any)?.archetype || 'professional-services'
  });

  // Build a lookup of pages by id
  const pageMap = new Map<string, any>();
  for (const page of spec.pages || []) {
    pageMap.set(page.id, page);
  }

  for (const page of spec.pages || []) {
    const isHome = page.isHome || page.slug === '/' || page.slug === '';
    let canonicalPath: string;
    let filePath: string;

    if (isHome) {
      canonicalPath = '/';
      filePath = 'src/pages/index.astro';
    } else {
      // Calculate path from parent or slug
      if (page.path) {
        canonicalPath = page.path.startsWith('/') ? page.path : `/${page.path}`;
      } else {
        const segments: string[] = [];
        let curr = page;
        while (curr) {
          const cleanSlug = curr.slug.replace(/^\/+|\/+$/g, '');
          if (cleanSlug) segments.unshift(cleanSlug);
          curr = curr.parentId ? pageMap.get(curr.parentId) : null;
        }
        canonicalPath = `/${segments.join('/')}`;
      }

      // Ensure no trailing slash for non-home file path derivation
      // Replace {token} syntax with Astro's dynamic [token] file syntax
      const relativePath = canonicalPath.replace(/^\/+/, '').replace(/\{([^}]+)\}/g, '[$1]');
      filePath = `src/pages/${relativePath}.astro`;
    }

    // Determine relative layout path based on directory depth of filePath
    // e.g. src/pages/index.astro -> depth 0 -> ../layouts/DefaultLayout.astro
    // e.g. src/pages/case-studies/{slug}.astro -> depth 1 -> ../../layouts/DefaultLayout.astro
    const pageSubDir = filePath.replace(/^src\/pages\//, '');
    const depth = (pageSubDir.match(/\//g) || []).length;
    const layoutPrefix = depth === 0 ? '../layouts/' : `${'../'.repeat(depth + 1)}layouts/`;
    const registryPrefix = depth === 0 ? '../components/registry/' : `${'../'.repeat(depth + 1)}components/registry/`;

    const title = page.seo?.title || page.title || 'Page';
    // If the title contains un-interpolated tokens like {item.title}, sanitize for static template rendering
    const cleanTitle = title.replace(/\{item\.[^}]+\}/g, 'Detail');
    // Prevent double-appending site title if it is already present in cleanTitle
    const fullTitle = (isHome || cleanTitle.toLowerCase().includes(siteTitle.toLowerCase()))
      ? cleanTitle
      : `${cleanTitle} | ${siteTitle}`;
    const rawDesc = page.seo?.description || spec.site?.seo?.defaultDescription || '';
    const description = rawDesc.replace(/\{item\.[^}]+\}/g, '');

    const layoutRes = resolveLayoutForTemplate(page.templateId);
    const layoutPath = `${layoutPrefix}${layoutRes.templateFileName}`;

    const sections: ResolvedSection[] = [];
    for (const sec of page.sections || []) {
      const regMeta = lookupRegistryComponent(sec.componentType);
      if (regMeta) {
        const secProps = { ...(sec.props || {}) };
        if (sec.variant && !secProps.variant) {
          secProps.variant = sec.variant;
        }
        sections.push({
          id: sec.id,
          componentType: sec.componentType,
          componentName: regMeta.componentName,
          importPath: `${registryPrefix}${regMeta.templateFileName}`,
          props: secProps
        });
      }
    }

    // Match dynamic collection slug e.g. "services/[slug]" or "services/{slug}" -> "services"
    let collectionSlug: string | undefined;
    let mockRecords: Array<{ params: Record<string, string>; props?: Record<string, any> }> | undefined;

    const dynamicMatch = canonicalPath.match(/\/([a-zA-Z0-9_-]+)\/(?:\[|\{)([a-zA-Z0-9_-]+)(?:\]|\})/);
    if (dynamicMatch) {
      collectionSlug = dynamicMatch[1];
      const paramName = dynamicMatch[2];
      const collItems = hydration.collections[collectionSlug] || hydration.collections['services'] || [];
      mockRecords = collItems.map((item) => ({
        params: { [paramName]: item.slug },
        props: { item: item.data, title: item.title, id: item.id }
      }));
    }

    routes.push({
      pageId: page.id,
      slug: page.slug,
      canonicalPath,
      filePath,
      templateId: page.templateId || 'default',
      layoutFile: layoutPath,
      seo: {
        title: fullTitle,
        description,
        canonicalUrl: canonicalPath
      },
      sections,
      collectionSlug,
      mockRecords
    });
  }

  return routes;
}
