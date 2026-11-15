export interface CMSThemeTokenSet {
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primaryContrastText: string;
  accent?: string;
  fontFamily?: string;
  backgroundLight?: string;
  backgroundDark?: string;
}

export interface CMSBrandIdentity {
  brandName: string;
  logoUrl?: string;
  monogram: string;
  faviconUrl?: string;
}

export interface CMSThemeArtifact {
  path: string;
  content: string;
  type: 'stylesheet' | 'component' | 'config-fragment';
}

export interface CMSThemeResult {
  artifacts: CMSThemeArtifact[];
  tokens: CMSThemeTokenSet;
  identity: CMSBrandIdentity;
}

export interface ICMSThemeCompiler {
  compile(spec: any, targetCMS: 'payload' | 'sanity' | 'wordpress'): CMSThemeResult;
}
