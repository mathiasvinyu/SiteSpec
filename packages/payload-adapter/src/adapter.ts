import * as fs from 'node:fs';
import * as path from 'node:path';
import type { SiteSpecV1 } from '@sitespec/core';
import { MockDataGenerator } from '@sitespec/core';
import type {
  CMSAdapter,
  CMSCapabilities,
  CMSGenerateOptions,
  CMSGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import {
  compilePayloadCollection,
  compileUsersCollection,
  compileMediaCollection,
  compilePagesCollection
} from './generators/collections.js';
import { generatePayloadBlockDefinitions } from './generators/blocks.js';
import { generatePayloadConfig } from './generators/config.js';
import { generateSeedScript } from './generators/seed.js';
import {
  generatePackageJson,
  generateTsConfig,
  generateNextConfig,
  generateEnvExample,
  generateAdminPage,
  generateAdminNotFound,
  generateAdminLayout,
  generateApiRoute,
  generateImportMap
} from './generators/app-files.js';
import {
  generateCustomScss,
  generateBrandLogo,
  generateBrandIcon,
} from './generators/styling.js';
import {
  compileSiteSettingsGlobal,
  compileNavigationGlobal,
} from './generators/globals.js';
import { CMSThemeCompiler } from '@sitespec/adapter-framework';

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
    const filesEmitted: string[] = [];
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

    // 1. Core Application Scaffolding
    writeFile('package.json', generatePackageJson(spec.site?.id || 'sitespec-payload-cms'));
    writeFile('tsconfig.json', generateTsConfig());
    writeFile('next.config.mjs', generateNextConfig());
    writeFile('.env.example', generateEnvExample());

    // Next.js App Router endpoints for Payload v3
    writeFile('src/app/(payload)/admin/[[...segments]]/page.tsx', generateAdminPage());
    writeFile('src/app/(payload)/admin/[[...segments]]/not-found.tsx', generateAdminNotFound());
    writeFile('src/app/(payload)/admin/importMap.js', generateImportMap());
    writeFile('src/app/(payload)/layout.tsx', generateAdminLayout());
    writeFile('src/app/(payload)/api/[...slug]/route.ts', generateApiRoute());

    // 2. CMS Theme & Brand Styling
    const themeCompiler = new CMSThemeCompiler();
    const tokens = themeCompiler.resolveTokens(spec);
    const identity = themeCompiler.resolveIdentity(spec);

    writeFile('src/app/(payload)/custom.scss', generateCustomScss(tokens));
    writeFile('src/app/(payload)/components/BrandLogo.tsx', generateBrandLogo(identity, tokens));
    writeFile('src/app/(payload)/components/BrandIcon.tsx', generateBrandIcon(identity, tokens));

    // 3. Modular Block Definitions
    writeFile('src/blocks.ts', generatePayloadBlockDefinitions());

    // 4. Default System Collections
    writeFile('src/collections/Users.ts', compileUsersCollection());
    writeFile('src/collections/Media.ts', compileMediaCollection());
    writeFile('src/collections/Pages.ts', compilePagesCollection());

    // 5. Dynamic SiteSpec Collections
    const registeredCollections: Array<{ slug: string; varName: string; importFile: string }> = [
      { slug: 'pages', varName: 'PagesCollection', importFile: 'Pages' }
    ];

    for (const ent of entities) {
      const slug = ent.slug || ent.id || 'collection';
      const cleanName = slug
        .replace(/[-_](\w)/g, (_: string, c: string) => c.toUpperCase())
        .replace(/^(\w)/, (_: string, c: string) => c.toUpperCase());
      const varName = cleanName + 'Collection';
      const filename = `src/collections/${slug}.ts`;

      writeFile(filename, compilePayloadCollection(ent));
      registeredCollections.push({
        slug,
        varName,
        importFile: slug
      });
      collectionsEmitted.push(slug);
    }

    // 4. CMS Globals (Site Settings & Navigation)
    const siteSettings = {
      businessName: spec.site?.name || 'SiteSpec',
      tagline: (spec.site as any)?.tagline,
      contactEmail: (spec.site as any)?.contact?.email,
      phone: (spec.site as any)?.contact?.phone,
      address: (spec.site as any)?.contact?.address
    };

    writeFile('src/globals/SiteSettings.ts', compileSiteSettingsGlobal(siteSettings));
    writeFile('src/globals/Navigation.ts', compileNavigationGlobal({
      copyrightText: `© ${new Date().getFullYear()} ${spec.site?.name || 'SiteSpec'}. All rights reserved.`
    }));

    const registeredGlobals = [
      { slug: 'site-settings', varName: 'SiteSettingsGlobal', importFile: 'SiteSettings' },
      { slug: 'navigation', varName: 'NavigationGlobal', importFile: 'Navigation' }
    ];

    // 5. Seed Data Generator (Hydrate Mock Data)
    let mockData: Record<string, any[]> = {};
    try {
      const hydration = MockDataGenerator.hydrate(spec as any, {
        seed: spec.metadata?.id || 'sitespec-mock-seed',
        archetype: (spec.site as any)?.archetype || 'professional-services'
      });
      mockData = hydration.collections || {};
    } catch {
      // Fallback if MockDataGenerator cannot hydrate
      mockData = {};
    }

    writeFile('src/seed.ts', generateSeedScript(mockData, spec));

    // 6. Central Payload Config
    writeFile('payload.config.ts', generatePayloadConfig({
      collections: registeredCollections,
      globals: registeredGlobals,
      routableCollections: collectionsEmitted,
      enableSeeder: true,
      brandName: identity.brandName,
    }));

    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted,
      schemasEmitted: filesEmitted.filter((f) => f.includes('collections/')),
      collectionsEmitted,
      diagnostics: []
    };
  }

  public async exportSchema(spec: SiteSpecV1): Promise<{ format: string; schema: unknown }> {
    const entities = (spec.site as any).entities || (spec as any).contentModel?.contentTypes || [];
    return {
      format: 'payload-collections',
      schema: entities.map((e: any) => ({
        slug: e.slug || e.id,
        code: compilePayloadCollection(e)
      }))
    };
  }
}
