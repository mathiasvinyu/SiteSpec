import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { generateAstroSite } from '../src/index.js';
import { generateSiteSpecFromDiscovery } from '../../../src/studio/discovery-engine.js';

describe('Payload CMS Headless Client & Dynamic Ingestion', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), `sitespec-payload-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('emits payload-client.ts and .env.example when generating a site with collections', async () => {
    // Generate valid canonical spec via Discovery Engine
    const spec = generateSiteSpecFromDiscovery({
      businessName: 'Apex Advisory Group',
      archetype: 'professional-services',
      headline: 'Corporate Decarbonization Advisory'
    });

    const result = await generateAstroSite(spec, {
      outDir: tempDir,
      mode: 'clean'
    });

    if (!result.success) {
      console.error('DIAGNOSTICS:', result.diagnostics);
    }

    expect(result.success).toBe(true);

    const clientPath = path.join(tempDir, 'src/lib/payload-client.ts');
    const envPath = path.join(tempDir, '.env.example');

    expect(fs.existsSync(clientPath)).toBe(true);
    expect(fs.existsSync(envPath)).toBe(true);

    const clientContent = fs.readFileSync(clientPath, 'utf8');
    expect(clientContent).toContain('export class PayloadClient');
    expect(clientContent).toContain('public async find');
    expect(clientContent).toContain('public async findBySlug');
    expect(clientContent).toContain('PAYLOAD_PUBLIC_SERVER_URL');

    const envContent = fs.readFileSync(envPath, 'utf8');
    expect(envContent).toContain('PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000');
  });

  it('generates dynamic routes with resilient getStaticPaths() querying payloadClient and falling back', async () => {
    const spec = generateSiteSpecFromDiscovery({
      businessName: 'Apex Advisory Group',
      archetype: 'professional-services',
      headline: 'Corporate Decarbonization Advisory'
    });

    const result = await generateAstroSite(spec, {
      outDir: tempDir,
      mode: 'clean'
    });

    expect(result.success).toBe(true);

    // In professional-services archetype, /services/[slug].astro is generated
    const serviceDetailPagePath = path.join(tempDir, 'src/pages/services/[slug].astro');
    expect(fs.existsSync(serviceDetailPagePath)).toBe(true);

    const pageContent = fs.readFileSync(serviceDetailPagePath, 'utf8');
    expect(pageContent).toContain('export async function getStaticPaths()');
    expect(pageContent).toContain("const { payloadClient } = await import('../../lib/payload-client');");
    expect(pageContent).toContain('if (payloadClient.isConfigured())');
    expect(pageContent).toContain("const docs = await payloadClient.find('services');");
    expect(pageContent).toContain('return fallback;');
  });
});
