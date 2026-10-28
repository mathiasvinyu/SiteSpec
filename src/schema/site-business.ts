import { z } from "zod";
import { BCP47TagSchema, ExtensionsEnvelopeSchema, KebabIdSchema } from "./primitives.js";

export const AudienceSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    needs: z.array(z.string().min(1)).min(1)
  })
  .strict();

export const ConversionGoalSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    priority: z.enum(["primary", "secondary"]),
    targetPageId: KebabIdSchema,
    targetFormId: KebabIdSchema.optional()
  })
  .strict();

export const GlobalSeoSchema = z
  .object({
    titleTemplate: z.string().min(1),
    defaultDescription: z.string().min(1),
    defaultOpenGraphImageAssetId: KebabIdSchema.optional(),
    robotsDefault: z
      .object({
        index: z.boolean(),
        follow: z.boolean()
      })
      .strict(),
    structuredDataTypes: z.array(z.string().min(1)).min(1)
  })
  .strict();

export const ComplianceSchema = z
  .object({
    privacyPolicyPageId: KebabIdSchema.optional(),
    cookieConsentRequired: z.boolean(),
    accessibilityTarget: z.enum(["WCAG-2.1-AA", "WCAG-2.1-AAA"])
  })
  .strict();

export const SiteSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    tagline: z.string().optional(),
    primaryDomain: z.string().url(),
    locales: z
      .object({
        default: BCP47TagSchema,
        supported: z.array(BCP47TagSchema).min(1)
      })
      .strict(),
    audiences: z.array(AudienceSchema).min(1),
    goals: z.array(ConversionGoalSchema).min(1),
    seo: GlobalSeoSchema,
    compliance: ComplianceSchema,
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

export const TrustSignalSchema = z
  .object({
    id: KebabIdSchema,
    label: z.string().min(1),
    category: z.enum(["certification", "accreditation", "metric", "award", "guarantee"])
  })
  .strict();

export const BusinessSchema = z
  .object({
    legalName: z.string().min(1),
    brandName: z.string().min(1),
    industry: z.string().min(1),
    foundedYear: z.number().int().min(1800).max(2100).optional(),
    summary: z.string().min(1),
    valueProposition: z.string().min(1),
    brandVoice: z
      .object({
        tone: z.array(z.string().min(1)).min(1),
        styleGuidelines: z.array(z.string().min(1)).min(1)
      })
      .strict(),
    contacts: z
      .object({
        primaryEmail: z.string().email(),
        primaryPhone: z.string().min(3).optional(),
        pressEmail: z.string().email().optional(),
        supportEmail: z.string().email().optional()
      })
      .strict(),
    socialProfiles: z
      .array(
        z
          .object({
            platform: z.string().min(1),
            url: z.string().url()
          })
          .strict()
      )
      .optional(),
    trustSignals: z.array(TrustSignalSchema).optional(),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

