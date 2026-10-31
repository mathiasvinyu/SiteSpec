import { readFile, writeFile } from 'node:fs/promises';
import { computeCanonicalHash, stringifyCanonicalJson } from '@sitespec/sitespec-assembly';
import { validateSiteSpec } from '@sitespec/core';

export class ApprovalService {
  async approveSpecification(specPath: string, approverName: string): Promise<{ success: boolean; contentHash: string; siteSpec: any }> {
    const raw = await readFile(specPath, 'utf8');
    const spec = JSON.parse(raw);

    // Verify specification passes validation
    const valResult = validateSiteSpec(spec, { verifyContentHash: false });
    if (!valResult.valid) {
      throw new Error(`Cannot approve specification: ${valResult.errors.length} validation errors present.`);
    }

    // Set approval status & metadata
    spec.metadata.status = 'approved';
    spec.metadata.approval = {
      approvedBy: approverName,
      approvedAt: new Date().toISOString(),
    };
    spec.metadata.updatedAt = new Date().toISOString();

    // Recompute canonical hash
    const hash = computeCanonicalHash(spec);
    spec.metadata.contentHash = `sha256:${hash}`;

    // Write back locked specification
    await writeFile(specPath, stringifyCanonicalJson(spec), 'utf8');

    return {
      success: true,
      contentHash: `sha256:${hash}`,
      siteSpec: spec,
    };
  }
}

