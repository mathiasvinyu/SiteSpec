import type { SiteSpecV1 } from '@sitespec/core';
import type {
  CMSAdapter,
  CMSCapabilities,
  CMSGenerateOptions,
  CMSGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { compileWordPressAdapter } from '../dist/index.js';

export class WordPressCMSAdapter implements CMSAdapter {
  public readonly id = 'wordpress';
  public readonly name = 'WordPress CMS Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'cms' as const;

  public readonly capabilities: CMSCapabilities = {
    contentModeling: true,
    taxonomies: true,
    relationships: true,
    globals: false,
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
    const bundle = compileWordPressAdapter(spec, {
      prefix: options.prefix,
      outDir: options.outDir
    });

    const emittedFiles = Object.keys(bundle.files || {});
    const entities = (spec as any).contentModel?.contentTypes || (spec.site as any).entities || [];
    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted: emittedFiles,
      schemasEmitted: emittedFiles.filter((f) => f.endsWith('.json') || f.endsWith('.php')),
      collectionsEmitted: entities.map((e: any) => e.slug || e.name || e.id || 'entity'),
      diagnostics: []
    };
  }

  public async exportSchema(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }> {
    const bundle = compileWordPressAdapter(spec);
    return {
      format: 'wordpress-artifact-bundle',
      schema: bundle
    };
  }
}
