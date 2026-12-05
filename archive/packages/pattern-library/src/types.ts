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

export interface StarterKitPage {
  title: string;
  slug: string;
  description?: string;
  blocks: SiteSpecBlock[];
}

export interface StarterKitTokens {
  colors: {
    primary: string;
    secondary?: string;
    background: string;
    text: string;
    accent?: string;
  };
  fonts?: {
    heading: string;
    body: string;
  };
}

export interface StarterKit {
  id: string;
  name: string;
  description: string;
  industry: string;
  tags: string[];
  tokens: StarterKitTokens;
  navigation: {
    header: Array<{ label: string; href: string }>;
    footer: Array<{ label: string; href: string }>;
  };
  pages: StarterKitPage[];
}

export interface StarterKitSummary {
  id: string;
  name: string;
  description: string;
  industry: string;
  tags: string[];
  pageCount: number;
}
