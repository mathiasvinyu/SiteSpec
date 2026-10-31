import type { ReusableContentBlock, ContentEntity } from '@sitespec/content-blueprint';

export interface PageSectionIntentInfo {
  pagePath: string;
  sectionIntents: string[];
}

export class ContentReusePlanner {
  public planReusableContent(
    entities: ContentEntity[],
    pageSections: PageSectionIntentInfo[]
  ): ReusableContentBlock[] {
    const blocks: ReusableContentBlock[] = [];
    const sectionCounts = new Map<string, string[]>();

    for (const page of pageSections) {
      for (const intent of page.sectionIntents) {
        const pages = sectionCounts.get(intent) || [];
        pages.push(page.pagePath);
        sectionCounts.set(intent, pages);
      }
    }

    const entityNames = new Set(entities.map((e) => e.name));

    // Flag recurring intents (used on 2 or more pages)
    for (const [intent, pages] of sectionCounts.entries()) {
      if (pages.length >= 2) {
        let boundEntity: string | undefined = undefined;

        if (intent.includes('faq') && entityNames.has('faq')) {
          boundEntity = 'faq';
        } else if ((intent.includes('testimonial') || intent.includes('review')) && entityNames.has('testimonial')) {
          boundEntity = 'testimonial';
        } else if (intent.includes('service') && entityNames.has('service')) {
          boundEntity = 'service';
        }

        blocks.push({
          block_id: `reusable_${intent.replace(/[^a-z0-9_]/g, '_')}`,
          display_name: `Reusable ${intent.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Block`,
          description: `Standardized ${intent} block reused across pages for layout consistency`,
          bound_entity: boundEntity,
          used_on_pages: Array.from(new Set(pages)),
        });
      }
    }

    return blocks;
  }
}

