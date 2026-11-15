import type { SiteSpecV1 } from '@sitespec/core';
import type {
  CMSAdapter,
  CMSCapabilities,
  CMSGenerateOptions,
  CMSGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { WordPressCPTGenerator } from './generators/cpt-generator.js';
import { ACFFieldGroupGenerator } from './generators/acf-generator.js';
import { WPGraphQLGenerator } from './generators/graphql-generator.js';
import { generateWordPressAdminTheme } from './generators/admin-theme.js';
import { CMSThemeCompiler } from '@sitespec/adapter-framework';
import * as fs from 'node:fs';
import * as path from 'node:path';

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
    const prefix = options.prefix || 'sitespec_';
    const entities = (spec as any).contentModel?.contentTypes || (spec.site as any).entities || [];
    const filesEmitted: string[] = [];
    const schemasEmitted: string[] = [];
    const collectionsEmitted: string[] = [];
    const outDir = options.outDir;

    const writeFile = (relPath: string, content: string) => {
      filesEmitted.push(relPath);
      if (outDir) {
        const fullPath = path.join(outDir, relPath);
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    };

    // 1. Admin Theme & Login Branding
    const themeCompiler = new CMSThemeCompiler();
    const tokens = themeCompiler.resolveTokens(spec);
    const identity = themeCompiler.resolveIdentity(spec);

    writeFile('admin-theme.php', generateWordPressAdminTheme(identity, tokens));

    // 2. Custom Post Types & Schemas
    for (const ent of entities) {
      const cpt = WordPressCPTGenerator.generate(ent, prefix);
      const acf = ACFFieldGroupGenerator.generate(ent, cpt.key);
      const gql = WPGraphQLGenerator.generate(
        cpt.key,
        cpt.graphqlSingleName,
        cpt.graphqlPluralName,
        ent.fields || []
      );

      const cptPath = `cpts/${cpt.key}.php`;
      const acfJsonPath = `acf-json/${acf.key}.json`;
      const gqlPath = `graphql/${cpt.graphqlPluralName}.graphql`;

      writeFile(cptPath, cpt.phpCode);
      writeFile(acfJsonPath, JSON.stringify(acf.jsonDefinition, null, 2));
      writeFile(gqlPath, gql.queryDocument);

      schemasEmitted.push(acfJsonPath, cptPath);
      collectionsEmitted.push(cpt.key);
    }

    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted,
      schemasEmitted,
      collectionsEmitted,
      diagnostics: []
    };
  }

  public async exportSchema(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }> {
    const entities = (spec as any).contentModel?.contentTypes || (spec.site as any).entities || [];
    return {
      format: 'wordpress-artifact-bundle',
      schema: entities.map((e: any) => ({
        cpt: WordPressCPTGenerator.generate(e),
        acf: ACFFieldGroupGenerator.generate(e, e.slug || e.id)
      }))
    };
  }
}
