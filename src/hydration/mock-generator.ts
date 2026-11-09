import type { SiteSpecV1 } from '../types/sitespec.js';
import type { HydratedDataset, HydratedRecord, HydrationOptions } from './types.js';
import { DeterministicSeeder } from './seeder.js';
import { professionalServicesDictionary } from './dictionaries/professional-services.js';
import { localBusinessDictionary } from './dictionaries/local-business.js';
import { digitalSaasDictionary } from './dictionaries/digital-saas.js';
import { enterpriseDictionary } from './dictionaries/enterprise.js';

export class MockDataGenerator {
  public static hydrate(spec: SiteSpecV1, options?: HydrationOptions): HydratedDataset {
    const seed = options?.seed || spec.metadata?.id || 'sitespec-mock-seed';
    const seeder = new DeterministicSeeder(seed);
    const archetype = options?.archetype || (spec.site as any)?.archetype || 'professional-services';

    const dictionary = this.selectDictionary(archetype);
    const collections: Record<string, HydratedRecord[]> = {};

    // 1. Identify collections from pages or contentModel
    const collectionSlugs = new Set<string>();

    for (const page of spec.pages || []) {
      const match = page.slug?.match(/^([a-zA-Z0-9_-]+)\/\[/);
      if (match) {
        collectionSlugs.add(match[1]);
      }
      if (page.path) {
        const pathMatch = page.path.match(/^([a-zA-Z0-9_-]+)\/\[/);
        if (pathMatch) collectionSlugs.add(pathMatch[1]);
      }
    }

    // Default primary collections if none found
    if (collectionSlugs.size === 0) {
      collectionSlugs.add('services');
      collectionSlugs.add('team');
      collectionSlugs.add('case-studies');
    }

    // 2. Generate records for each collection
    for (const slug of collectionSlugs) {
      collections[slug] = this.generateCollection(slug, dictionary, seeder, options?.recordsPerCollection || 4);
    }

    return {
      archetype,
      generatedAt: new Date().toISOString(),
      collections
    };
  }

  private static selectDictionary(archetype: string) {
    const lower = archetype.toLowerCase();
    if (lower.includes('local') || lower.includes('vet') || lower.includes('medical') || lower.includes('contractor')) {
      return localBusinessDictionary;
    }
    if (lower.includes('saas') || lower.includes('digital') || lower.includes('tech') || lower.includes('product')) {
      return digitalSaasDictionary;
    }
    if (lower.includes('enterprise') || lower.includes('logistics') || lower.includes('global')) {
      return enterpriseDictionary;
    }
    return professionalServicesDictionary;
  }

  private static generateCollection(
    slug: string,
    dictionary: any,
    seeder: DeterministicSeeder,
    count: number
  ): HydratedRecord[] {
    const records: HydratedRecord[] = [];
    const sourceData = dictionary[this.normalizeDictKey(slug)] || dictionary.services || [];

    for (let i = 0; i < count; i++) {
      const item = sourceData[i % sourceData.length] || {
        title: `Item ${i + 1}`,
        slug: `item-${i + 1}`,
        description: `Description for item ${i + 1}.`
      };

      records.push({
        id: `${slug}-${i + 1}`,
        entityId: slug,
        slug: item.slug || `${slug}-${i + 1}`,
        title: item.title || `Entry ${i + 1}`,
        data: {
          ...item,
          rating: seeder.int(4, 5),
          featured: i === 0,
          order: i + 1
        },
        metadata: {
          createdAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'published'
        }
      });
    }

    return records;
  }

  private static normalizeDictKey(slug: string): string {
    const clean = slug.toLowerCase().replace(/[-_]/g, '');
    if (clean.includes('service')) return 'services';
    if (clean.includes('team') || clean.includes('member') || clean.includes('doctor') || clean.includes('leadership')) return 'team';
    if (clean.includes('case') || clean.includes('study') || clean.includes('result') || clean.includes('project')) return 'caseStudies';
    return 'services';
  }
}

