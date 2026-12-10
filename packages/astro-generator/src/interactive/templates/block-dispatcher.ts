/**
 * Dynamic BlockDispatcher template for Astro.
 * Receives an array of polymorphic layout blocks (from Payload CMS or SiteSpec static fallback)
 * and dispatches them to their corresponding registered visual variant components with live preview DOM hooks.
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
import PricingTable from './PricingTable.astro';
import FAQ from './FAQ.astro';
import LogoTicker from './LogoTicker.astro';
import ProcessSteps from './ProcessSteps.astro';
import ComparisonMatrix from './ComparisonMatrix.astro';
import TeamGrid from './TeamGrid.astro';
import ContactForm from './ContactForm.astro';
import SplitContent from './SplitContent.astro';

interface Props {
  blocks: any[];
}

const { blocks = [] } = Astro.props;

function normalizeBlockType(type: string): string {
  if (!type) return '';
  const clean = type.toLowerCase().replace(/[-_]/g, '');
  if (clean.includes('pageheader')) return 'pageHeader';
  if (clean.includes('hero')) return 'hero';
  if (clean.includes('stat')) return 'stats';
  if (clean.includes('pricing') || clean.includes('tier') || clean.includes('plan')) return 'pricing';
  if (clean.includes('faq') || clean.includes('accordion') || clean.includes('question')) return 'faq';
  if (clean.includes('logo') || clean.includes('ticker') || clean.includes('partner') || clean.includes('brand') || clean.includes('trust') || clean.includes('badge')) return 'logoTicker';
  if (clean.includes('process') || clean.includes('step') || clean.includes('howitworks') || clean.includes('timeline')) return 'processSteps';
  if (clean.includes('comparison') || clean.includes('matrix') || clean.includes('vs')) return 'comparisonMatrix';
  if (clean.includes('team') || clean.includes('member') || clean.includes('leadership')) return 'teamGrid';
  if (clean.includes('contact') || clean.includes('form') || clean.includes('inquiry')) return 'contactForm';
  if (clean.includes('split') || clean.includes('content') || clean.includes('sidebyside')) return 'splitContent';
  if (clean.includes('feature')) return 'features';
  if (clean.includes('testimonial') || clean.includes('review')) return 'testimonials';
  if (clean.includes('cta') || clean.includes('calltoaction') || clean.includes('banner')) return 'cta';
  if (clean.includes('gallery') || clean.includes('media')) return 'mediaGallery';
  if (clean.includes('text') || clean.includes('article') || clean.includes('markdown')) return 'richText';
  return type;
}
---

<div id="sitespec-blocks-root">
  {blocks && blocks.map((block: any, idx: number) => {
    const bType = normalizeBlockType(block.blockType || block.type || block.componentType);

    return (
      <div data-sitespec-block={bType} data-block-id={block.sectionId || block.id || idx} data-block-index={idx}>
        {bType === 'hero' && <Hero {...block} />}
        {bType === 'pageHeader' && <Hero {...block} variant="page-header" />}
        {bType === 'stats' && <Stats {...block} />}
        {bType === 'features' && <FeatureGrid {...block} />}
        {bType === 'pricing' && <PricingTable {...block} />}
        {bType === 'faq' && <FAQ {...block} />}
        {bType === 'logoTicker' && <LogoTicker {...block} />}
        {bType === 'processSteps' && <ProcessSteps {...block} />}
        {bType === 'comparisonMatrix' && <ComparisonMatrix {...block} />}
        {bType === 'teamGrid' && <TeamGrid {...block} />}
        {bType === 'contactForm' && <ContactForm {...block} />}
        {bType === 'splitContent' && <SplitContent {...block} />}
        {bType === 'testimonials' && <Testimonials {...block} />}
        {bType === 'cta' && <CTA {...block} />}
        {bType === 'mediaGallery' && <MediaGallery {...block} />}
        {bType === 'richText' && <RichText {...block} />}
      </div>
    );
  })}
</div>
`;
}
