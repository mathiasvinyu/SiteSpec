import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdir, rm, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { GeneratorService } from '../../src/services/generator.service.js';
import { ApprovalService } from '../../src/services/approval.service.js';
import { createValidBundleFixture } from '../../../sitespec-assembly/tests/fixtures/blueprint-bundle.fixture.js';

describe('GeneratorService & ApprovalService (US3)', () => {
  const tmpDir = join(process.cwd(), 'tmp-test-artifacts');

  beforeEach(async () => {
    await mkdir(tmpDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it('should generate candidate artifacts and write sitespec.json and synthesis-report.md', async () => {
    const generator = new GeneratorService();
    const bundle = createValidBundleFixture();

    const result = await generator.generateFromBundle(bundle, { targetStatus: 'candidate' });
    expect(result.success).toBe(true);

    await generator.writeArtifacts(tmpDir, result);

    const specContent = await readFile(join(tmpDir, 'sitespec.json'), 'utf8');
    const spec = JSON.parse(specContent);
    expect(spec.site.name).toBe('Veridian Peak Advisory');

    const reportContent = await readFile(join(tmpDir, 'synthesis-report.md'), 'utf8');
    expect(reportContent).toContain('# SiteSpec Synthesis Report: Veridian Peak Advisory');
    expect(reportContent).toContain('## Provenance Breakdown');
  });

  it('should transition specification from candidate to approved with locked hash', async () => {
    const generator = new GeneratorService();
    const bundle = createValidBundleFixture();
    const result = await generator.generateFromBundle(bundle, { targetStatus: 'candidate' });
    await generator.writeArtifacts(tmpDir, result);

    const specPath = join(tmpDir, 'sitespec.json');
    const approval = new ApprovalService();
    const approvedRes = await approval.approveSpecification(specPath, 'Elena Rostova, Managing Partner');

    expect(approvedRes.success).toBe(true);
    expect(approvedRes.siteSpec.metadata.status).toBe('approved');
    expect(approvedRes.siteSpec.metadata.approval.approvedBy).toBe('Elena Rostova, Managing Partner');
    expect(approvedRes.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });
});

