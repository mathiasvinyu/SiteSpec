import { z } from 'zod';

export const QuestionTemplateSchema = z.object({
  id: z.string().min(1),
  category: z.enum(['business', 'audience', 'content', 'technical', 'design']),
  prompt: z.string().min(1),
  placeholder: z.string().optional(),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
  helpText: z.string().optional()
});

export const DiscoveryGuidanceSchema = z.object({
  questions: z.array(QuestionTemplateSchema),
  targetAudience: z.array(z.string()),
  primaryGoals: z.array(z.string()),
  kpis: z.array(z.string()),
  suggestedValuePropositions: z.array(z.string()).optional()
});

export const PageSectionTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  description: z.string().optional(),
  required: z.boolean().optional()
});

export const PageTemplateSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  type: z.enum(['standard', 'listing', 'detail', 'landing', 'utility']),
  sections: z.array(PageSectionTemplateSchema),
  isEssential: z.boolean().optional(),
  order: z.number().optional()
});

export const NavigationItemTemplateSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    label: z.string().min(1),
    pageSlug: z.string().optional(),
    externalUrl: z.string().optional(),
    children: z.array(NavigationItemTemplateSchema).optional()
  })
);

export const NavigationTemplateSchema = z.object({
  id: z.string().min(1),
  location: z.enum(['header', 'footer', 'sidebar', 'mobile']),
  items: z.array(NavigationItemTemplateSchema)
});

export const RoutePatternSchema = z.object({
  path: z.string().min(1),
  entityType: z.string().optional(),
  description: z.string().optional()
});

export const ArchitectureGuidanceSchema = z.object({
  pages: z.array(PageTemplateSchema),
  navigation: z.array(NavigationTemplateSchema),
  routes: z.array(RoutePatternSchema)
});

export const EntityFieldTemplateSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['string', 'text', 'number', 'boolean', 'date', 'image', 'relation', 'select', 'array']),
  required: z.boolean().optional(),
  options: z.array(z.string()).optional(),
  description: z.string().optional()
});

export const EntityTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  singularName: z.string().min(1),
  pluralName: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  fields: z.array(EntityFieldTemplateSchema)
});

export const TaxonomyTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  hierarchical: z.boolean(),
  terms: z.array(z.string())
});

export const RelationshipTemplateSchema = z.object({
  fromEntityId: z.string().min(1),
  toEntityId: z.string().min(1),
  type: z.enum(['one-to-one', 'one-to-many', 'many-to-many']),
  field: z.string().min(1)
});

export const ContentGuidanceSchema = z.object({
  entities: z.array(EntityTemplateSchema),
  taxonomies: z.array(TaxonomyTemplateSchema),
  relationships: z.array(RelationshipTemplateSchema)
});

export const DesignTraitSchema = z.object({
  name: z.string().min(1),
  category: z.enum(['vibe', 'density', 'visual-style']),
  value: z.string().min(1)
});

export const ColorPaletteTemplateSchema = z.object({
  primary: z.string().min(1),
  secondary: z.string().min(1),
  accent: z.string().optional(),
  neutralLight: z.string().min(1),
  neutralDark: z.string().min(1),
  background: z.string().min(1)
});

export const TypographyTemplateSchema = z.object({
  headingFamily: z.string().min(1),
  bodyFamily: z.string().min(1),
  scaleRatio: z.number().positive()
});

export const SpacingScaleSchema = z.object({
  baseUnit: z.number().positive(),
  scale: z.record(z.string())
});

export const DesignGuidanceSchema = z.object({
  traits: z.array(DesignTraitSchema),
  palette: ColorPaletteTemplateSchema,
  typography: TypographyTemplateSchema,
  spacing: SpacingScaleSchema
});

export const AcceleratorRuleSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['requires', 'conflicts', 'recommends']),
  targetAcceleratorId: z.string().optional(),
  message: z.string().min(1)
});

export const AcceleratorMetadataSchema = z.object({
  author: z.string().min(1),
  organization: z.string().optional(),
  tags: z.array(z.string()),
  license: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1)
});

export const AcceleratorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/, "Must follow Semantic Versioning (e.g. 1.0.0)"),
  description: z.string().min(1),
  industry: z.array(z.string()).optional(),
  scope: z.enum(['core', 'organization', 'private', 'public']),
  discovery: DiscoveryGuidanceSchema,
  architecture: ArchitectureGuidanceSchema,
  content: ContentGuidanceSchema,
  design: DesignGuidanceSchema,
  rules: z.array(AcceleratorRuleSchema).optional(),
  metadata: AcceleratorMetadataSchema
});

