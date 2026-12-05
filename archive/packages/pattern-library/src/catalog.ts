import type { CatalogBlockDefinition, BlockCategory } from './types.js';
import type { SiteSpecBlock } from '@sitespec/adapter-framework';

import { heroDefinition } from './definitions/hero.js';
import { featuresDefinition } from './definitions/features.js';
import { pricingDefinition } from './definitions/pricing.js';
import { testimonialsDefinition } from './definitions/testimonials.js';
import { ctaDefinition } from './definitions/cta.js';
import { teamDefinition } from './definitions/team.js';
import { faqDefinition } from './definitions/faq.js';
import { processDefinition } from './definitions/process.js';
import { socialProofDefinition } from './definitions/social-proof.js';
import { richTextDefinition } from './definitions/rich-text.js';

/**
 * Complete catalog list of all 10 core block definitions.
 */
export const BLOCK_CATALOG: CatalogBlockDefinition[] = [
  heroDefinition,
  featuresDefinition,
  pricingDefinition,
  testimonialsDefinition,
  ctaDefinition,
  teamDefinition,
  faqDefinition,
  processDefinition,
  socialProofDefinition,
  richTextDefinition,
];

/**
 * Returns all available block definitions in the catalog.
 */
export function getBlockCatalog(): CatalogBlockDefinition[] {
  return BLOCK_CATALOG;
}

/**
 * Retrieves a single block definition by its canonical slug.
 */
export function getBlockDefinition(slug: string): CatalogBlockDefinition | undefined {
  return BLOCK_CATALOG.find((b) => b.slug === slug);
}

/**
 * Retrieves all block definitions that belong to a specific category.
 */
export function getBlocksByCategory(category: BlockCategory): CatalogBlockDefinition[] {
  return BLOCK_CATALOG.filter((b) => b.category === category);
}

/**
 * Returns a fully populated, schema-valid sample block payload.
 */
export function getBlockSampleData(slug: string, variant?: string): SiteSpecBlock | undefined {
  const block = getBlockDefinition(slug);
  if (!block) return undefined;

  const targetVariant =
    variant ||
    block.variants.find((v) => v.isDefault)?.value ||
    block.variants[0]?.value ||
    'default';

  const sample = block.sampleData[targetVariant] || Object.values(block.sampleData)[0] || {};

  return {
    id: `blk-${slug}-${Date.now().toString(36)}`,
    blockType: block.slug,
    variant: targetVariant,
    ...sample,
  };
}
