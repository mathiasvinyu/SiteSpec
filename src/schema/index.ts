import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { UrlMigrationSchema, ResearchSchema } from "./blueprint.js";
import { ContentModelSchema } from "./content-model.js";
import { DesignSystemSchema } from "./design-system.js";
import { MetadataSchema } from "./metadata.js";
import {
  AssetDescriptorSchema,
  DeploymentProfileSchema,
  FormSchema,
  NavigationSchema,
  PageSchema,
  PageTemplateSchema
} from "./pages-navigation.js";
import { ExtensionsEnvelopeSchema, SpecVersionSchema } from "./primitives.js";
import { BusinessSchema, SiteSchema } from "./site-business.js";
import { InteractiveFormSpecSchema } from "../interactive/form-schema.js";
import { SearchFilterSpecSchema } from "../interactive/search-filter-schema.js";
import { PortalBlueprintSpecSchema } from "../interactive/portal-schema.js";

export const MANDATORY_ROOT_SECTIONS = [

  "specVersion",
  "metadata",
  "site",
  "business",
  "designSystem",
  "contentModel",
  "pageTemplates",
  "pages",
  "navigation"
] as const;

export const SiteSpecV1Schema = z
  .object({
    $schema: z.string().url().optional(),
    specVersion: SpecVersionSchema,
    metadata: MetadataSchema,
    site: SiteSchema,
    business: BusinessSchema,
    designSystem: DesignSystemSchema,
    contentModel: ContentModelSchema,
    pageTemplates: z.array(PageTemplateSchema).min(1),
    pages: z.array(PageSchema).min(1),
    navigation: z.array(NavigationSchema).min(1),
    research: ResearchSchema.optional(),
    urlMigration: UrlMigrationSchema.optional(),
    forms: z.array(FormSchema).optional(),
    interactiveForms: z.array(InteractiveFormSpecSchema).optional(),
    searchFilters: z.array(SearchFilterSpecSchema).optional(),
    portals: z.array(PortalBlueprintSpecSchema).optional(),
    assets: z.array(AssetDescriptorSchema).optional(),
    deploymentProfiles: z.array(DeploymentProfileSchema).optional(),
    extensions: ExtensionsEnvelopeSchema.optional()
  })
  .strict();

/**
 * Deterministically exports the canonical JSON Schema Draft 2020-12 contract.
 */
export function exportJsonSchema(): Record<string, unknown> {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const contractPath = path.resolve(__dirname, "../../specs/001-define-sitespec-v1/contracts/sitespec.schema.json");
  const raw = fs.readFileSync(contractPath, "utf8");
  return JSON.parse(raw) as Record<string, unknown>;
}

