import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { PayloadCMSAdapter } from '../src/adapter.js';

describe('PayloadCMSAdapter Full App Scaffolding', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-payload-app-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  const mockSpec: any = {
    specVersion: '1.0.0',
    metadata: {
      id: 'spec-test-scaffold',
      version: '1.0.0'
    },
    site: {
      id: 'apex-advisory-cms',
      name: 'Apex Advisory Group',
      primaryDomain: 'https://apexadvisory.com'
    },
    contentModel: {
      taxonomies: [],
      contentTypes: [
        {
          id: 'services',
          name: 'Service',
          pluralName: 'Services',
          kind: 'collection',
          routeable: true,
          identifierField: 'slug',
          fields: [
            { id: 'title', label: 'Title', type: 'shortText', required: true },
            { id: 'slug', label: 'Slug', type: 'slug', required: true },
            { id: 'summary', label: 'Summary', type: 'longText' }
          ]
        },
        {
          id: 'case-studies',
          name: 'Case Study',
          pluralName: 'Case Studies',
          kind: 'collection',
          routeable: true,
          identifierField: 'slug',
          fields: [
            { id: 'title', label: 'Title', type: 'shortText', required: true },
            { id: 'slug', label: 'Slug', type: 'slug', required: true },
            { id: 'client', label: 'Client', type: 'shortText' }
          ]
        }
      ]
    }
  };

  it('scaffolds a complete bootable Payload CMS v3 application directory', async () => {
    const adapter = new PayloadCMSAdapter();
    const result = await adapter.generate(mockSpec, { outDir: tempDir });

    expect(result.adapterId).toBe('payload');
    expect(result.filesEmitted).toContain('package.json');
    expect(result.filesEmitted).toContain('tsconfig.json');
    expect(result.filesEmitted).toContain('next.config.mjs');
    expect(result.filesEmitted).toContain('.env.example');
    expect(result.filesEmitted).toContain('payload.config.ts');
    expect(result.filesEmitted).toContain('src/collections/Users.ts');
    expect(result.filesEmitted).toContain('src/collections/Media.ts');
    expect(result.filesEmitted).toContain('src/collections/services.ts');
    expect(result.filesEmitted).toContain('src/collections/case-studies.ts');
    expect(result.filesEmitted).toContain('src/seed.ts');

    // 1. Verify package.json
    const pkg = JSON.parse(fs.readFileSync(path.join(tempDir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('apex-advisory-cms');
    expect(pkg.dependencies.payload).toBeDefined();
    expect(pkg.dependencies['@payloadcms/next']).toBeDefined();
    expect(pkg.dependencies['@payloadcms/db-sqlite']).toBeDefined();

    // 2. Verify payload.config.ts registers all collections & CORS
    const configContent = fs.readFileSync(path.join(tempDir, 'payload.config.ts'), 'utf8');
    expect(configContent).toContain("import { ServicesCollection } from './src/collections/services.js';");
    expect(configContent).toContain("import { CaseStudiesCollection } from './src/collections/case-studies.js';");
    expect(configContent).toContain("collections: [UsersCollection, MediaCollection, ServicesCollection, CaseStudiesCollection]");
    expect(configContent).toContain("sqliteAdapter");
    expect(configContent).toContain("postgresAdapter");
    expect(configContent).toContain("cors: [process.env.FRONTEND_URL || 'http://localhost:4321'");
    expect(configContent).toContain("seedDatabase(payload)");

    // 3. Verify collection files export valid configs
    const serviceColContent = fs.readFileSync(path.join(tempDir, 'src/collections/services.ts'), 'utf8');
    expect(serviceColContent).toContain("export const ServicesCollection: CollectionConfig = {");
    expect(serviceColContent).toContain("slug: 'services'");
    expect(serviceColContent).toContain("name: 'title'");
    expect(serviceColContent).toContain("type: 'text'");

    // 4. Verify seed.ts contains seed logic
    const seedContent = fs.readFileSync(path.join(tempDir, 'src/seed.ts'), 'utf8');
    expect(seedContent).toContain("export async function seedDatabase(payload: Payload)");
  });
});

