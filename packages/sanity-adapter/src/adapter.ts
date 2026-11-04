import type { SiteSpecV1 } from '@sitespec/core';
import type {
  CMSAdapter,
  CMSCapabilities,
  CMSGenerateOptions,
  CMSGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { compileSanitySchema } from './generators/schemas.js';

export class SanityCMSAdapter implements CMSAdapter {
  public readonly id = 'sanity';
  public readonly name = 'Sanity Studio v3 CMS Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'cms' as const;

  public readonly capabilities: CMSCapabilities = {
    contentModeling: true,
    taxonomies: true,
    relationships: true,
    globals: true,
    mediaHandling: true,
    draftContent: true,
    webhooks: true,
    graphql: true,
    restApi: true
  };

  public async validate(spec: SiteSpecV1, _options?: CMSGenerateOptions): Promise<AdapterValidationResult> {
    const diagnostics: DiagnosticItem[] = [];
    if (!spec || !spec.site) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_INVALID_SPEC',
        message: 'Invalid SiteSpec: missing site object.'
      });
      return { valid: false, diagnostics };
    }
    return { valid: true, diagnostics };
  }

  public async generate(spec: SiteSpecV1, options: CMSGenerateOptions): Promise<CMSGenerateResult> {
    const entities = (spec as any).contentModel?.contentTypes || (spec.site as any).entities || [];
    const filesEmitted: string[] = ['sanity.config.ts', 'schemas/index.ts'];
    const schemasEmitted: string[] = [];

    for (const ent of entities) {
      const schemaCode = compileSanitySchema(ent);
      const filename = `schemas/${ent.slug || ent.id || 'entity'}.ts`;
      filesEmitted.push(filename);
      schemasEmitted.push(filename);
    }

    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted,
      schemasEmitted,
      collectionsEmitted: entities.map((e: any) => e.slug || e.id || e.name),
      diagnostics: []
    };
  }

  public async exportSchema(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }> {
    const entities = (spec.site as any).entities || [];
    const schemas = entities.map((e: any) => ({
      name: e.slug || e.id,
      code: compileSanitySchema(e)
    }));
    return {
      format: 'sanity-schemas',
      schema: schemas
    };
  }
}
