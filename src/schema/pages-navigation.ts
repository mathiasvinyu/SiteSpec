import { PageBlueprintShape } from "./blueprint.js";
import { z } from "zod";
import { ComponentInstanceSchema, RegionIdSchema } from "./components.js";
import { FieldDefinitionSchema } from "./content-model.js";
import { ExtensionsEnvelopeSchema, KebabIdSchema } from "./primitives.js";

export const PageTemplateSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    regions: z
      .array(
        z
          .object({
            id: RegionIdSchema,
            disposition: z.enum(["fullBleed", "contained", "twoColumnAsymmetric", "splitScreen"])
          })
          .strict()
      )
      .min(1),
    chrome: z
      .object({
        showPrimaryHeader: z.boolean(),
        showUtilityHeader: z.boolean(),
        showBreadcrumbs: z.boolean(),
        showFooter: z.boolean()
      })
      .strict(),
    pinnedComponents: z.array(ComponentInstanceSchema).optional()
  })
  .strict();

export const PageSeoSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    canonicalStrategy: z.enum(["self", "custom"]),
    customCanonicalUrl: z.string().url().optional(),
    robots: z
      .object({
        index: z.boolean(),
        follow: z.boolean()
      })
      .strict()
      .optional(),
    openGraph: z
      .object({
        type: z.string().optional(),
        imageAssetId: KebabIdSchema.optional()
      })
      .strict()
      .optional(),
    structuredDataTypes: z.array(z.string().min(1)).optional()
  })
  .strict();

export const PageSchema = z
  .object({
    id: KebabIdSchema,
    kind: z.enum(["static", "collectionIndex", "collectionDetail", "taxonomyArchive", "system"]),
    title: z.string().min(1),
    slug: z.string(),
    path: z.string().startsWith("/"),
    routePattern: z.string().startsWith("/").optional(),
    parentId: KebabIdSchema.optional(),
    breadcrumbParentId: KebabIdSchema.optional(),
    isHome: z.boolean(),
    contentTypeId: KebabIdSchema.optional(),
    taxonomyId: KebabIdSchema.optional(),
    templateId: KebabIdSchema,
    ...PageBlueprintShape,
    seo: PageSeoSchema,
    sections: z.array(ComponentInstanceSchema).min(1),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

export const NavigationItemSchema: z.ZodTypeAny = z.lazy(() =>
  z
    .object({
      id: KebabIdSchema,
      label: z.string().min(1),
      targetType: z.enum(["page", "externalUrl", "group"]),
      pageId: KebabIdSchema.optional(),
      externalUrl: z.string().url().optional(),
      emphasis: z.enum(["default", "primaryButton", "secondaryButton"]).optional(),
      children: z.array(NavigationItemSchema).optional()
    })
    .strict()
);

export const NavigationSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    placement: z.enum(["primaryHeader", "utilityHeader", "footerColumns", "mobileDrawer", "legalFooter"]),
    items: z.array(NavigationItemSchema).min(1)
  })
  .strict();

export const FormSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    intent: z.enum(["leadCapture", "contactInquiry", "bookingRequest", "newsletterSignup"]),
    fields: z.array(FieldDefinitionSchema).min(1),
    consent: z
      .object({
        required: z.boolean(),
        label: z.string().min(1),
        privacyPageId: KebabIdSchema.optional()
      })
      .strict(),
    submissionPolicy: z
      .object({
        submitButtonLabel: z.string().min(1),
        successMessage: z.string().min(1),
        spamProtectionLevel: z.enum(["standard", "strict"])
      })
      .strict()
  })
  .strict();

export const AssetDescriptorSchema = z
  .object({
    id: KebabIdSchema,
    kind: z.enum(["image", "vector", "video", "document"]),
    logicalPath: z.string().min(1),
    altText: z.string().min(1),
    dimensions: z
      .object({
        width: z.number().int().positive(),
        height: z.number().int().positive()
      })
      .strict()
      .optional()
  })
  .strict();

export const DeploymentProfileSchema = z
  .object({
    id: KebabIdSchema,
    name: z.string().min(1),
    renderingMode: z.enum(["static", "staticWithIncrementalRebuild", "hybrid", "server"]),
    requiredCapabilities: z.array(
      z.enum([
        "staticPreRendering",
        "webhookTriggeredRebuild",
        "formSubmissionHandler",
        "httpSecurityHeaders",
        "edgeRedirects",
        "serverRendering"
      ])
    ),
    redirects: z
      .array(
        z
          .object({
            sourcePath: z.string().startsWith("/"),
            destinationPath: z.string().startsWith("/"),
            permanent: z.boolean()
          })
          .strict()
      )
      .optional(),
    securityPosture: z
      .object({
        enforceHttps: z.boolean(),
        contentSecurityPolicyMode: z.enum(["baseline", "strict"])
      })
      .strict(),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

