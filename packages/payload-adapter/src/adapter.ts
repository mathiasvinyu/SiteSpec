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
  compileMediaCollection
} from './generators/collections.js';
import { generatePayloadConfig } from './generators/config.js';
import { generateSeedScript } from './generators/seed.js';
import {
  generatePackageJson,
  generateTsConfig,
  generateNextConfig,
  generateEnvExample
} from './generators/app-files.js';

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

    // 2. Default System Collections
    writeFile('src/collections/Users.ts', compileUsersCollection());
    writeFile('src/collections/Media.ts', compileMediaCollection());

    // 3. Dynamic SiteSpec Collections
    const registeredCollections: Array<{ slug: string; varName: string; importFile: string }> = [];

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

    // 4. Seed Data Generator (Hydrate Mock Data)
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

    writeFile('src/seed.ts', generateSeedScript(mockData));

    // 5. Central Payload Config
    writeFile('payload.config.ts', generatePayloadConfig({
      collections: registeredCollections,
      enableSeeder: true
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
