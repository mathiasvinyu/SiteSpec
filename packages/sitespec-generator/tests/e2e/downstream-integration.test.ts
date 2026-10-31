import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdir, rm, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { GeneratorService } from '../../src/services/generator.service.js';
import { ApprovalService } from '../../src/services/approval.service.js';
import { generateAstroSite } from '@sitespec/astro-generator';
import { compileWordPressAdapter } from '@sitespec/wordpress-adapter';

describe('Downstream Generator Integration (US4)', () => {
  const tmpDir = join(process.cwd(), 'tmp-downstream-test');
  const indDir = join(process.cwd(), 'packages/sitespec-generator/tests/fixtures/industries/professional-services');

  beforeEach(async () => {
    await mkdir(tmpDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it('should synthesize SiteSpec, approve it, and feed it into downstream Astro and WordPress compilers', async () => {
    // 1. Synthesize candidate SiteSpec
    const generator = new GeneratorService();
    const result = await generator.generateFromDirectory(indDir, { targetStatus: 'candidate' });
    expect(result.success).toBe(true);

    await generator.writeArtifacts(tmpDir, result);

    // 2. Approve the candidate
    const specPath = join(tmpDir, 'sitespec.json');
    const approval = new ApprovalService();
    const approvedRes = await approval.approveSpecification(specPath, 'Director of Engineering');
    expect(approvedRes.success).toBe(true);

    const approvedSpec = approvedRes.siteSpec;

    // 3. Downstream Compile: Astro Generator
    const astroOutDir = join(tmpDir, 'astro-dist');
    const astroResult = await generateAstroSite(approvedSpec, {
      outDir: astroOutDir,
      projectName: 'veridian-peak-astro',
    });
    expect(astroResult.success).toBe(true);
    expect(astroResult.diagnostics.filter(d => d.level === 'error')).toHaveLength(0);

    // 4. Downstream Compile: WordPress Adapter
    const wpResult = compileWordPressAdapter(approvedSpec);
    expect(wpResult).toBeDefined();
    expect(wpResult.manifest).toBeDefined();
    expect(wpResult.files.length).toBeGreaterThanOrEqual(1);
  });
});
