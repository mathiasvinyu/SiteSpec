import { resolveLayoutForTemplate } from './05-resolve-layout.js';
import { lookupRegistryComponent } from '../registry/index.js';
export function resolveRoutes(spec) {
    const routes = [];
    const siteTitle = spec.site?.name || 'SiteSpec Website';
    // Build a lookup of pages by id
    const pageMap = new Map();
    for (const page of spec.pages || []) {
        pageMap.set(page.id, page);
    }
    for (const page of spec.pages || []) {
        const isHome = page.isHome || page.slug === '/' || page.slug === '';
        let canonicalPath;
        let filePath;
        if (isHome) {
            canonicalPath = '/';
            filePath = 'src/pages/index.astro';
        }
        else {
            // Calculate path from parent or slug
            if (page.path) {
                canonicalPath = page.path.startsWith('/') ? page.path : `/${page.path}`;
            }
            else {
                const segments = [];
                let curr = page;
                while (curr) {
                    const cleanSlug = curr.slug.replace(/^\/+|\/+$/g, '');
                    if (cleanSlug)
                        segments.unshift(cleanSlug);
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
        const fullTitle = isHome ? cleanTitle : `${cleanTitle} | ${siteTitle}`;
        const rawDesc = page.seo?.description || spec.site?.seo?.defaultDescription || '';
        const description = rawDesc.replace(/\{item\.[^}]+\}/g, '');
        const layoutRes = resolveLayoutForTemplate(page.templateId);
        const layoutPath = `${layoutPrefix}${layoutRes.templateFileName}`;
        const sections = [];
        for (const sec of page.sections || []) {
            const regMeta = lookupRegistryComponent(sec.componentType);
            if (regMeta) {
                sections.push({
                    id: sec.id,
                    componentType: sec.componentType,
                    componentName: regMeta.componentName,
                    importPath: `${registryPrefix}${regMeta.templateFileName}`,
                    props: sec.props || {}
                });
            }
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
            sections
        });
    }
    return routes;
}
