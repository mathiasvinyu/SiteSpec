export type AcceleratorScope = 'core' | 'organization' | 'private' | 'public';

export interface QuestionTemplate {
  id: string;
  category: 'business' | 'audience' | 'content' | 'technical' | 'design';
  prompt: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  helpText?: string;
}

export interface DiscoveryGuidance {
  questions: QuestionTemplate[];
  targetAudience: string[];
  primaryGoals: string[];
  kpis: string[];
  suggestedValuePropositions?: string[];
}

export interface PageSectionTemplate {
  id: string;
  name: string;
  type: string;
  description?: string;
  required?: boolean;
}

export interface PageTemplate {
  id: string;
  title: string;
  slug: string;
  type: 'standard' | 'listing' | 'detail' | 'landing' | 'utility';
  sections: PageSectionTemplate[];
  isEssential?: boolean;
  order?: number;
}

export interface NavigationItemTemplate {
  label: string;
  pageSlug?: string;
  externalUrl?: string;
  children?: NavigationItemTemplate[];
}

export interface NavigationTemplate {
  id: string;
  location: 'header' | 'footer' | 'sidebar' | 'mobile';
  items: NavigationItemTemplate[];
}

export interface RoutePattern {
  path: string;
  entityType?: string;
  description?: string;
}

export interface ArchitectureGuidance {
  pages: PageTemplate[];
  navigation: NavigationTemplate[];
  routes: RoutePattern[];
}

export interface EntityFieldTemplate {
  name: string;
  label: string;
  type: 'string' | 'text' | 'number' | 'boolean' | 'date' | 'image' | 'relation' | 'select' | 'array';
  required?: boolean;
  options?: string[];
  description?: string;
}

export interface EntityTemplate {
  id: string;
  name: string;
  singularName: string;
  pluralName: string;
  slug: string;
  description?: string;
  fields: EntityFieldTemplate[];
}

export interface TaxonomyTemplate {
  id: string;
  name: string;
  slug: string;
  hierarchical: boolean;
  terms: string[];
}

export interface RelationshipTemplate {
  fromEntityId: string;
  toEntityId: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  field: string;
}

export interface ContentGuidance {
  entities: EntityTemplate[];
  taxonomies: TaxonomyTemplate[];
  relationships: RelationshipTemplate[];
}

export interface DesignTrait {
  name: string;
  category: 'vibe' | 'density' | 'visual-style';
  value: string;
}

export interface ColorPaletteTemplate {
  primary: string;
  secondary: string;
  accent?: string;
  neutralLight: string;
  neutralDark: string;
  background: string;
}

export interface TypographyTemplate {
  headingFamily: string;
  bodyFamily: string;
  scaleRatio: number;
}

export interface SpacingScale {
  baseUnit: number;
  scale: Record<string, string>;
}

export interface DesignGuidance {
  traits: DesignTrait[];
  palette: ColorPaletteTemplate;
  typography: TypographyTemplate;
  spacing: SpacingScale;
}

export interface AcceleratorRule {
  id: string;
  type: 'requires' | 'conflicts' | 'recommends';
  targetAcceleratorId?: string;
  message: string;
}

export interface AcceleratorMetadata {
  author: string;
  organization?: string;
  tags: string[];
  license: string;
  createdAt: string;
  updatedAt: string;
}

export interface Accelerator {
  id: string;
  name: string;
  version: string;
  description: string;
  industry?: string[];
  scope: AcceleratorScope;
  discovery: DiscoveryGuidance;
  architecture: ArchitectureGuidance;
  content: ContentGuidance;
  design: DesignGuidance;
  rules?: AcceleratorRule[];
  metadata: AcceleratorMetadata;
}

export interface ValidationDiagnostic {
  path: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  valid: boolean;
  diagnostics: ValidationDiagnostic[];
}

