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
import {
  generateSanityTheme,
  generateSanityLogo,
  generateSanityConfig,
} from './generators/styling.js';
import { CMSThemeCompiler } from '@sitespec/adapter-framework';
import * as fs from 'node:fs';
import * as path from 'node:path';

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
    const filesEmitted: string[] = [];
    const schemasEmitted: string[] = [];
    const schemaSlugs: string[] = [];
    const outDir = options.outDir;

    const writeFile = (relPath: string, content: string) => {
      filesEmitted.push(relPath);
      if (outDir) {
        const fullPath = path.join(outDir, relPath);
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    };

    // 1. Theme & Custom Logo Branding
    const themeCompiler = new CMSThemeCompiler();
    const tokens = themeCompiler.resolveTokens(spec);
    const identity = themeCompiler.resolveIdentity(spec);

    writeFile('theme.ts', generateSanityTheme(tokens));
    writeFile('components/StudioLogo.tsx', generateSanityLogo(identity, tokens));

    // 2. Entity Schemas
    for (const ent of entities) {
      const slug = ent.slug || ent.id || 'entity';
      const schemaCode = compileSanitySchema(ent);
      const filename = `schemas/${slug}.ts`;
      writeFile(filename, schemaCode);
      schemasEmitted.push(filename);
      schemaSlugs.push(slug);
    }

    // 3. Schema Index
    const indexExports = schemaSlugs.map(s => `export * from './${s}';`).join('\n');
    writeFile('schemas/index.ts', indexExports + '\n');

    // 4. Sanity Studio Config
    writeFile('sanity.config.ts', generateSanityConfig({
      projectId: (spec.site as any)?.sanity?.projectId || 'sitespec-project',
      dataset: (spec.site as any)?.sanity?.dataset || 'production',
      title: identity.brandName,
      schemaTypes: schemaSlugs
    }));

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
