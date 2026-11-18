/**
 * Generator for src/seed.ts.
 * Implements an automated database seeder using Payload's Local API.
 * Hydrates collections and pre-populates the Pages collection with full block layouts.
 */

function normalizeBlockType(type: string): string {
  if (!type) return 'hero';
  const clean = type.toLowerCase().replace(/[-_]/g, '');
  if (clean.includes('hero')) return 'hero';
  if (clean.includes('stat')) return 'stats';
  if (clean.includes('pricing') || clean.includes('tier') || clean.includes('plan')) return 'pricing';
  if (clean.includes('faq') || clean.includes('accordion') || clean.includes('question')) return 'faq';
  if (clean.includes('logo') || clean.includes('ticker') || clean.includes('partner') || clean.includes('brand')) return 'logoCloud';
  if (clean.includes('process') || clean.includes('step') || clean.includes('howitworks') || clean.includes('timeline')) return 'processSteps';
  if (clean.includes('team') || clean.includes('member') || clean.includes('leadership')) return 'teamGrid';
  if (clean.includes('contact') || clean.includes('form') || clean.includes('inquiry')) return 'contactForm';
  if (clean.includes('feature')) return 'features';
  if (clean.includes('testimonial') || clean.includes('review')) return 'testimonials';
  if (clean.includes('cta') || clean.includes('calltoaction') || clean.includes('banner')) return 'cta';
  if (clean.includes('gallery') || clean.includes('media')) return 'mediaGallery';
  if (clean.includes('text') || clean.includes('article') || clean.includes('markdown')) return 'richText';
  return 'features';
}

export function generateSeedScript(mockData: Record<string, any[]>, spec?: any): string {
  const seedEntries: Record<string, any[]> = { ...mockData };

  // Compile full page documents from SiteSpec routes/pages
  const pages: any[] = [];
  const rawPages = spec?.pages || spec?.routes || [];

  for (const p of rawPages) {
    const rawPath = p.path || p.route || (p.id ? `/${p.id.replace(/^page-/, '')}` : '/');
    const slug = rawPath === '/' ? 'home' : rawPath.replace(/^\//, '').replace(/\//g, '-');
    const title = p.title || p.name || (slug.charAt(0).toUpperCase() + slug.slice(1));
    const description = p.meta?.description || p.description || `${title} page on ${spec?.site?.name || 'SiteSpec'}`;

    const sections = p.sections || p.blocks || [];
    const layout = sections.map((sec: any) => {
      const blockType = normalizeBlockType(sec.type || sec.patternId || sec.id);
      const props = sec.props || sec.data || {};
      return {
        blockType,
        ...props
      };
    });

    pages.push({
      title,
      slug,
      meta: {
        description
      },
      layout
    });
  }

  // Ensure default home page exists if spec had no pages array
  if (pages.length === 0) {
    pages.push({
      title: spec?.site?.name || 'Home',
      slug: 'home',
      meta: {
        description: 'Welcome to our website'
      },
      layout: [
        {
          blockType: 'hero',
          overline: 'Welcome',
          headline: spec?.site?.tagline || 'Empowering Digital Innovation',
          subheadline: 'Crafted with precision using modern headless architecture.',
          primaryCta: {
            label: 'Get In Touch',
            url: '/contact'
          }
        }
      ]
    });
  }

  seedEntries.pages = pages;
  const seedEntriesJson = JSON.stringify(seedEntries, null, 2);

  return `import type { Payload } from 'payload';

export const SEED_DATA: Record<string, any[]> = ${seedEntriesJson};

export async function seedDatabase(payload: Payload): Promise<void> {
  payload.logger.info('Checking for initial database seed data...');

  for (const [collectionSlug, records] of Object.entries(SEED_DATA)) {
    try {
      // Check if collection already has documents
      const existing = await (payload as any).find({
        collection: collectionSlug,
        limit: 1
      });

      if (existing.totalDocs === 0 && Array.isArray(records)) {
        payload.logger.info(\`Seeding collection "\${collectionSlug}" with \${records.length} records...\`);
        for (const item of records) {
          const payloadData = item.data ? { ...item.data, slug: item.slug || item.data.slug } : item;
          await (payload as any).create({
            collection: collectionSlug,
            data: payloadData
          });
        }
        payload.logger.info(\`Successfully seeded "\${collectionSlug}".\`);
      }
    } catch (err) {
      payload.logger.warn({ err }, \`Could not seed collection "\${collectionSlug}"\`);
    }
  }
}
`;
}
