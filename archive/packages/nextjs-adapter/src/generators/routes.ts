export interface ResolvedRoute {
  path: string;
  componentPath: string;
  title: string;
  pageId: string;
}

export function compileNextJsRoutes(pages: any[] = []): ResolvedRoute[] {
  return pages.map((p) => {
    const rawPath = p.slug || p.path || p.id || '';
    const cleanPath = rawPath === 'home' || rawPath === '/' || rawPath === '' ? '/' : `/${rawPath.replace(/^\/+/, '')}`;
    const componentPath = cleanPath === '/' ? 'app/page.tsx' : `app${cleanPath}/page.tsx`;
    return {
      path: cleanPath,
      componentPath,
      title: p.title || p.name || 'Untitled Page',
      pageId: p.id || rawPath
    };
  });
}

