/**
 * Dynamic BlockDispatcher template for Astro.
 * Receives an array of polymorphic layout blocks (from Payload CMS or SiteSpec static fallback)
 * and dispatches them to their corresponding registered visual variant components.
 */

export function generateBlockDispatcherTemplate(): string {
  return `---
import Hero from './Hero.astro';
import Stats from './Stats.astro';
import FeatureGrid from './FeatureGrid.astro';
import Testimonials from './Testimonials.astro';
import CTA from './CTA.astro';
import MediaGallery from './MediaGallery.astro';
import RichText from './RichText.astro';

interface Props {
  blocks: any[];
}

const { blocks = [] } = Astro.props;

function normalizeBlockType(type: string): string {
  if (!type) return '';
  const clean = type.toLowerCase().replace(/[-_]/g, '');
  if (clean.includes('hero')) return 'hero';
  if (clean.includes('stat')) return 'stats';
  if (clean.includes('feature')) return 'features';
  if (clean.includes('testimonial')) return 'testimonials';
  if (clean.includes('cta') || clean.includes('calltoaction')) return 'cta';
  if (clean.includes('gallery') || clean.includes('media')) return 'mediaGallery';
  if (clean.includes('text')) return 'richText';
  return type;
}
---

{blocks && blocks.map((block: any, idx: number) => {
  const bType = normalizeBlockType(block.blockType || block.type || block.componentType);

  switch (bType) {
    case 'hero':
      return <Hero key={block.id || idx} {...block} />;
    case 'stats':
      return <Stats key={block.id || idx} {...block} />;
    case 'features':
      return <FeatureGrid key={block.id || idx} {...block} />;
    case 'testimonials':
      return <Testimonials key={block.id || idx} {...block} />;
    case 'cta':
      return <CTA key={block.id || idx} {...block} />;
    case 'mediaGallery':
      return <MediaGallery key={block.id || idx} {...block} />;
    case 'richText':
      return <RichText key={block.id || idx} {...block} />;
    default:
      return (
        <!-- Unknown block type: {block.blockType || block.type} -->
      );
  }
})}
`;
}
