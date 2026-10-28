import { z } from "zod";
import { CamelIdSchema, ExtensionsEnvelopeSchema, KebabIdSchema } from "./primitives.js";

export const CANONICAL_COMPONENT_TYPES = [
  "hero-banner",
  "page-header",
  "feature-grid",
  "split-content",
  "stats-band",
  "process-steps",
  "collection-grid",
  "collection-featured",
  "collection-detail-view",
  "testimonial-showcase",
  "logo-cloud",
  "trust-badges",
  "cta-banner",
  "form-section",
  "faq-accordion",
  "location-directory",
  "rich-text-block",
  "media-gallery",
  "pricing-table",
  "comparison-matrix"
] as const;

export const ComponentTypeSchema = z.enum(CANONICAL_COMPONENT_TYPES);

export const ComponentIntentSchema = z.enum([
  "brandIntroduction",
  "valueProposition",
  "trustBuilding",
  "socialProof",
  "leadCapture",
  "navigationDiscovery",
  "educationalContent",
  "conversionAction"
]);

export const RegionIdSchema = z.enum(["header", "hero", "main", "sidebar", "beforeFooter", "footer"]);

export const ThemeOverrideSchema = z.enum(["default", "muted", "inverse", "brandAccent"]);

export const EmptyStatePolicySchema = z.enum(["hideSection", "showFallbackMessage", "renderStaticPropsOnly"]);

export const CtaDescriptorSchema = z
  .object({
    label: z.string().min(1),
    targetPageId: KebabIdSchema.optional(),
    externalUrl: z.string().url().optional()
  })
  .strict();

export const DataBindingSchema = z
  .object({
    source: z.enum(["contentType", "currentPageItem", "business", "taxonomy", "form"]),
    contentTypeId: KebabIdSchema.optional(),
    taxonomyId: KebabIdSchema.optional(),
    formId: KebabIdSchema.optional(),
    mode: z.enum(["collection", "single", "related"]).optional(),
    filter: z
      .object({
        field: CamelIdSchema,
        operator: z.enum(["eq", "neq", "in", "contains", "exists"]),
        value: z.unknown().optional()
      })
      .strict()
      .optional(),
    sort: z
      .array(
        z
          .object({
            field: CamelIdSchema,
            direction: z.enum(["asc", "desc"])
          })
          .strict()
      )
      .min(1)
      .optional(),
    limit: z.number().int().min(1).max(100).optional(),
    fieldMapping: z.record(CamelIdSchema, z.string().min(1)).optional()
  })
  .strict();

/**
 * Closed per-component `props` schemas and allowed `dataBindings` slot contracts (VAL-SYN-004).
 */
export interface ComponentContract {
  propsSchema: z.ZodTypeAny;
  allowedBindingSlots: string[];
  requiredBindingSlots: string[];
}

export const COMPONENT_CONTRACTS: Record<(typeof CANONICAL_COMPONENT_TYPES)[number], ComponentContract> = {
  "hero-banner": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        mediaAssetId: KebabIdSchema.optional(),
        primaryCta: CtaDescriptorSchema.optional(),
        secondaryCta: CtaDescriptorSchema.optional(),
        badgeItems: z.array(z.string()).optional()
      })
      .strict(),
    allowedBindingSlots: ["featuredItem"],
    requiredBindingSlots: []
  },
  "page-header": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        showBreadcrumbs: z.boolean().optional()
      })
      .strict(),
    allowedBindingSlots: ["item"],
    requiredBindingSlots: []
  },
  "feature-grid": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        columns: z.number().int().min(2).max(4).optional(),
        items: z
          .array(
            z
              .object({
                title: z.string().min(1),
                description: z.string().min(1),
                icon: z.string().optional()
              })
              .strict()
          )
          .min(1)
          .optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "split-content": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        body: z.string().min(1),
        mediaAssetId: KebabIdSchema.optional(),
        mediaPosition: z.enum(["left", "right"]).optional(),
        cta: CtaDescriptorSchema.optional()
      })
      .strict(),
    allowedBindingSlots: ["item"],
    requiredBindingSlots: []
  },
  "stats-band": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        items: z
          .array(
            z
              .object({
                value: z.string().min(1),
                label: z.string().min(1),
                context: z.string().optional()
              })
              .strict()
          )
          .min(1)
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "process-steps": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        steps: z
          .array(
            z
              .object({
                stepNumber: z.number().int().positive().optional(),
                title: z.string().min(1),
                description: z.string().min(1)
              })
              .strict()
          )
          .min(1)
      })
      .strict(),
    allowedBindingSlots: [],
    requiredBindingSlots: []
  },
  "collection-grid": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        subheadline: z.string().optional(),
        columns: z.number().int().min(1).max(4).optional(),
        enableTaxonomyFilter: z.boolean().optional(),
        filterTaxonomyId: KebabIdSchema.optional(),
        enablePagination: z.boolean().optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: ["items"]
  },
  "collection-featured": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        layoutStyle: z.string().optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: ["items"]
  },
  "collection-detail-view": {
    propsSchema: z
      .object({
        showTableOfContents: z.boolean().optional(),
        showShareLinks: z.boolean().optional(),
        showRelatedItems: z.boolean().optional()
      })
      .strict(),
    allowedBindingSlots: ["item"],
    requiredBindingSlots: ["item"]
  },
  "testimonial-showcase": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        layout: z.string().optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: ["items"]
  },
  "logo-cloud": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        assetIds: z.array(KebabIdSchema).min(1).optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "trust-badges": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        trustSignalIds: z.array(KebabIdSchema).min(1).optional(),
        items: z
          .array(
            z
              .object({
                label: z.string().min(1),
                category: z.string().optional()
              })
              .strict()
          )
          .min(1)
          .optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "cta-banner": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        primaryCta: CtaDescriptorSchema,
        secondaryCta: CtaDescriptorSchema.optional()
      })
      .strict(),
    allowedBindingSlots: [],
    requiredBindingSlots: []
  },
  "form-section": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        supportingCopy: z.string().optional(),
        showContactChannels: z.boolean().optional()
      })
      .strict(),
    allowedBindingSlots: ["form"],
    requiredBindingSlots: ["form"]
  },
  "faq-accordion": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        items: z
          .array(
            z
              .object({
                question: z.string().min(1),
                answer: z.string().min(1)
              })
              .strict()
          )
          .min(1)
          .optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "location-directory": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        showMapHint: z.boolean().optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: ["items"]
  },
  "rich-text-block": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        content: z.string().min(1)
      })
      .strict(),
    allowedBindingSlots: ["item"],
    requiredBindingSlots: []
  },
  "media-gallery": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().optional(),
        assetIds: z.array(KebabIdSchema).min(1).optional(),
        columns: z.number().int().min(2).max(4).optional()
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "pricing-table": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        tiers: z
          .array(
            z
              .object({
                name: z.string().min(1),
                price: z.string().min(1),
                period: z.string().optional(),
                description: z.string().optional(),
                features: z.array(z.string().min(1)).min(1),
                cta: CtaDescriptorSchema,
                highlighted: z.boolean().optional()
              })
              .strict()
          )
          .min(1)
      })
      .strict(),
    allowedBindingSlots: ["items"],
    requiredBindingSlots: []
  },
  "comparison-matrix": {
    propsSchema: z
      .object({
        overline: z.string().optional(),
        headline: z.string().min(1),
        columns: z.array(z.string().min(1)).min(2),
        rows: z
          .array(
            z
              .object({
                feature: z.string().min(1),
                values: z.array(z.union([z.string(), z.boolean()])).min(2)
              })
              .strict()
          )
          .min(1)
      })
      .strict(),
    allowedBindingSlots: [],
    requiredBindingSlots: []
  }
};

export const ComponentInstanceSchema: z.ZodTypeAny = z.lazy(() =>
  z
    .object({
      id: KebabIdSchema,
      componentType: ComponentTypeSchema,
      intent: ComponentIntentSchema,
      variant: z.string().min(1),
      region: RegionIdSchema,
      themeOverride: ThemeOverrideSchema.optional(),
      props: z.record(z.string(), z.unknown()).optional(),
      dataBindings: z.record(z.string(), DataBindingSchema).optional(),
      slots: z.record(z.string(), z.array(ComponentInstanceSchema)).optional(),
      emptyState: EmptyStatePolicySchema,
      extensions: ExtensionsEnvelopeSchema.optional()
    })
    .strict()
);

