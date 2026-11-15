import type { SiteSpecBlock } from '@sitespec/adapter-framework';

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
