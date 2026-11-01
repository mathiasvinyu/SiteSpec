import path from "node:path";
import { ExecutionContext } from "../workflow/execution-context.js";
import { ArtefactRegistry } from "../workspace/artefact-registry.js";
import { ContentModelEngine } from "@sitespec/content-model";

export interface ContentStageOptions {
  businessProfilePath?: string;
  architectureBlueprintPath?: string;
  outputPath?: string;
}

export class ContentStage {
  static readonly name = "content";

  static async execute(context: ExecutionContext, options: ContentStageOptions = {}): Promise<string[]> {
    const profilePath = options.businessProfilePath
      ? path.resolve(context.workspace.rootDir, options.businessProfilePath)
      : context.getArtifactPaths().businessProfile;

    const archPath = options.architectureBlueprintPath
      ? path.resolve(context.workspace.rootDir, options.architectureBlueprintPath)
      : context.getArtifactPaths().architectureBlueprint;

    const outputPath = options.outputPath
      ? path.resolve(context.workspace.rootDir, options.outputPath)
      : context.getArtifactPaths().contentModel;

    const rawProfile = ArtefactRegistry.loadYaml<any>(profilePath);
    const rawArch = ArtefactRegistry.loadYaml<any>(archPath);

    // Normalize business profile for ContentModelEngine input contract
    const normalizedProfile = {
      profile_id: rawProfile.id || rawProfile.profile_id,
      name: rawProfile.overview?.name || rawProfile.name || "Business Enterprise",
      industry: rawProfile.overview?.industry || rawProfile.industry || "Professional Services",
      description: rawProfile.overview?.summary || rawProfile.description,
      offerings: (rawProfile.offerings?.services || []).map((s: any) => s.name),
      contact: {
        email: rawProfile.contact?.email || "contact@example.com",
        phone: rawProfile.contact?.phone || "+1-800-555-0100"
      },
      locations: rawProfile.locations?.headquarters
        ? [
            {
              name: "Headquarters",
              street: rawProfile.locations.headquarters.street || "100 Main St",
              city: rawProfile.locations.headquarters.city || "San Francisco",
              state: rawProfile.locations.headquarters.stateOrRegion || "CA",
              postalCode: rawProfile.locations.headquarters.postalCode || "94105",
              country: rawProfile.locations.headquarters.country || "USA"
            }
          ]
        : Array.isArray(rawProfile.locations)
        ? rawProfile.locations
        : []
    };

    // Normalize architecture blueprint pages for ContentModelEngine input contract
    const normalizedArch = {
      blueprint_id: rawArch.id || rawArch.blueprint_id || "ab_default",
      site_id: rawArch.siteIdentity?.name || rawArch.site_id || "site_default",
      pages: (rawArch.pages || []).map((p: any) => ({
        id: p.id || p.page_id,
        path: p.route || p.path || "/",
        archetype: p.purpose || p.archetype || "landing",
        sections: (p.sections || []).map((s: any) => ({
          id: s.id || s.section_id || "sec_1",
          archetype: s.intent || s.archetype || "hero"
        }))
      }))
    };

    const engine = new ContentModelEngine();
    const contentModel = engine.generate({
      businessProfile: normalizedProfile,
      architectureBlueprint: normalizedArch
    });

    ArtefactRegistry.saveYaml(outputPath, contentModel, {
      approved: Boolean(context.options.approve),
      approver: context.options.approve
    });

    return [outputPath];
  }
}
