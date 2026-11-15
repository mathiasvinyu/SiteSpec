import type { BlockDefinition, SiteSpecBlock } from '@sitespec/adapter-framework';

export type BlockCategory =
  | 'hero'
  | 'features'
  | 'social-proof'
  | 'pricing'
  | 'testimonials'
  | 'team'
  | 'faq'
  | 'process'
  | 'cta'
  | 'rich-text';

export interface BlockVariantOption {
  value: string;
  label: string;
  description?: string;
  isDefault?: boolean;
}

export interface CatalogBlockDefinition extends BlockDefinition {
  category: BlockCategory;
  variants: BlockVariantOption[];
  tags: string[];
  sampleData: Record<string, Partial<SiteSpecBlock>>;
}
