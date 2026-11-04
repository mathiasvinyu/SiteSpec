import type { SiteSpecV1 } from '@sitespec/core';
import type {
  CMSAdapter,
  CMSCapabilities,
  CMSGenerateOptions,
  CMSGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { compilePayloadCollection } from './generators/collections.js';

export class PayloadCMSAdapter implements CMSAdapter {
  public readonly id = 'payload';
  public readonly name = 'Payload CMS v3 Adapter';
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
    const filesEmitted: string[] = ['payload.config.ts'];
    const collectionsEmitted: string[] = [];

    for (const ent of entities) {
      const code = compilePayloadCollection(ent);
      const filename = `collections/${ent.slug || ent.id || 'collection'}.ts`;
      filesEmitted.push(filename);
      collectionsEmitted.push(ent.slug || ent.id || ent.name);
    }

    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted,
      schemasEmitted: filesEmitted.filter((f) => f.startsWith('collections/')),
      collectionsEmitted,
      diagnostics: []
    };
  }

  public async exportSchema(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }> {
    const entities = (spec.site as any).entities || [];
    return {
      format: 'payload-collections',
      schema: entities.map((e: any) => ({
        slug: e.slug || e.id,
        code: compilePayloadCollection(e)
      }))
    };
  }
}
