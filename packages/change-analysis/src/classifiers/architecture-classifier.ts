import type { SemanticChange } from '../types.js';

export function classifyArchitectureChanges(source: any, target: any, basePath = 'architecture'): SemanticChange[] {
  const changes: SemanticChange[] = [];
  if (!source && !target) return changes;

  // 1. Pages
  const srcPages: any[] = source?.pages || [];
  const tgtPages: any[] = target?.pages || [];

  const srcPageMap = new Map<string, any>();
  const tgtPageMap = new Map<string, any>();

  srcPages.forEach((p, idx) => srcPageMap.set(p.slug || p.id || p.path || `page_${idx}`, { ...p, _idx: idx }));
  tgtPages.forEach((p, idx) => tgtPageMap.set(p.slug || p.id || p.path || `page_${idx}`, { ...p, _idx: idx }));

  // Check for renames or adds/mods
  const matchedTgtSlugs = new Set<string>();

  for (const [slug, tgt] of tgtPageMap.entries()) {
    if (srcPageMap.has(slug)) {
      matchedTgtSlugs.add(slug);
      const src = srcPageMap.get(slug);
      const parentMoved = (src.parent || src.parentPage) !== (tgt.parent || tgt.parentPage);
      if (parentMoved) {
        changes.push({
          id: `arch_page_move_${slug}`,
          type: 'MOVED',
          category: 'ARCHITECTURE_PAGE',
          path: `${basePath}.pages.${slug}.parent`,
          identifier: slug,
          label: `Page Hierarchy: ${tgt.title || tgt.name || slug}`,
          oldValue: src.parent || src.parentPage || 'root',
          newValue: tgt.parent || tgt.parentPage || 'root'
        });
      }
      if (JSON.stringify(src) !== JSON.stringify(tgt)) {
        changes.push({
          id: `arch_page_mod_${slug}`,
          type: 'MODIFIED',
          category: 'ARCHITECTURE_PAGE',
          path: `${basePath}.pages.${slug}`,
          identifier: slug,
          label: `Page: ${tgt.title || tgt.name || slug}`,
          oldValue: src,
          newValue: tgt
        });
      }
    } else {
      // Check if renamed from an unmatched source page with identical template/components
      let isRename = false;
      for (const [sSlug, src] of srcPageMap.entries()) {
        if (!tgtPageMap.has(sSlug) && !matchedTgtSlugs.has(sSlug)) {
          if (src.template === tgt.template && src.template !== undefined && (src.title === tgt.title || src.role === tgt.role)) {
            changes.push({
              id: `arch_page_ren_${sSlug}_to_${slug}`,
              type: 'RENAMED',
              category: 'ARCHITECTURE_PAGE',
              path: `${basePath}.pages.${slug}`,
              identifier: slug,
              label: `Page Renamed: ${sSlug} → ${slug}`,
              oldValue: sSlug,
              newValue: slug,
              details: { oldTitle: src.title, newTitle: tgt.title }
            });
            isRename = true;
            matchedTgtSlugs.add(slug);
            srcPageMap.delete(sSlug);
            break;
          }
        }
      }

      if (!isRename) {
        changes.push({
          id: `arch_page_add_${slug}`,
          type: 'ADDED',
          category: 'ARCHITECTURE_PAGE',
          path: `${basePath}.pages.${slug}`,
          identifier: slug,
          label: `Page: ${tgt.title || tgt.name || slug}`,
          newValue: tgt
        });
      }
    }
  }

  for (const [slug, src] of srcPageMap.entries()) {
    if (!tgtPageMap.has(slug)) {
      changes.push({
        id: `arch_page_rem_${slug}`,
        type: 'REMOVED',
        category: 'ARCHITECTURE_PAGE',
        path: `${basePath}.pages.${slug}`,
        identifier: slug,
        label: `Page: ${src.title || src.name || slug}`,
        oldValue: src
      });
    }
  }

  // 2. Navigation
  const srcNav: any[] = source?.navigation || source?.menus || [];
  const tgtNav: any[] = target?.navigation || target?.menus || [];
  if (JSON.stringify(srcNav) !== JSON.stringify(tgtNav)) {
    changes.push({
      id: `arch_nav_modified`,
      type: 'MODIFIED',
      category: 'ARCHITECTURE_NAVIGATION',
      path: `${basePath}.navigation`,
      identifier: 'primary_navigation',
      label: 'Primary Navigation Structure',
      oldValue: srcNav,
      newValue: tgtNav
    });
  }

  // 3. User Journeys
  const srcJourneys: any[] = source?.userJourneys || source?.journeys || [];
  const tgtJourneys: any[] = target?.userJourneys || target?.journeys || [];
  const srcJMap = new Map(srcJourneys.map((j: any, i: number) => [j.id || j.name || `j_${i}`, j]));
  const tgtJMap = new Map(tgtJourneys.map((j: any, i: number) => [j.id || j.name || `j_${i}`, j]));

  for (const [id, tgt] of tgtJMap.entries()) {
    if (!srcJMap.has(id)) {
      changes.push({
        id: `arch_journey_add_${id}`,
        type: 'ADDED',
        category: 'ARCHITECTURE_JOURNEY',
        path: `${basePath}.journeys.${id}`,
        identifier: id,
        label: `Journey: ${tgt.name || id}`,
        newValue: tgt
      });
    } else {
      const src = srcJMap.get(id);
      if (JSON.stringify(src) !== JSON.stringify(tgt)) {
        changes.push({
          id: `arch_journey_mod_${id}`,
          type: 'MODIFIED',
          category: 'ARCHITECTURE_JOURNEY',
          path: `${basePath}.journeys.${id}`,
          identifier: id,
          label: `Journey: ${tgt.name || id}`,
          oldValue: src,
          newValue: tgt
        });
      }
    }
  }

  for (const [id, src] of srcJMap.entries()) {
    if (!tgtJMap.has(id)) {
      changes.push({
        id: `arch_journey_rem_${id}`,
        type: 'REMOVED',
        category: 'ARCHITECTURE_JOURNEY',
        path: `${basePath}.journeys.${id}`,
        identifier: id,
        label: `Journey: ${src.name || id}`,
        oldValue: src
      });
    }
  }

  return changes;
}

