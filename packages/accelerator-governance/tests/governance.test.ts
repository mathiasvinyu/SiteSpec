import { describe, it, expect } from 'vitest';
import { AcceleratorDiffEngine } from '../src/diff.js';
import { AcceleratorAuditLogger } from '../src/audit.js';
import { AcceleratorReviewBridge } from '../src/review-bridge.js';
import { AccountingFirmAccelerator } from '@sitespec/industry-models';
import path from 'node:path';
import fs from 'node:fs/promises';

describe('Accelerator Governance (US6)', () => {
  it('computes semantic diff against accelerator baseline', () => {
    const diffEngine = new AcceleratorDiffEngine();

    const modified = {
      architecture: {
        pages: [
          { slug: '/', title: 'Home' },
          { slug: '/custom-portal', title: 'Client Tax Vault' } // added
          // '/services' removed
        ]
      },
      design: {
        palette: {
          primary: '#10B981' // modified
        }
      }
    };

    const diffs = diffEngine.computeBaselineDiff(AccountingFirmAccelerator, modified);

    expect(diffs.some(d => d.kind === 'added' && d.path.includes('custom-portal'))).toBe(true);
    expect(diffs.some(d => d.kind === 'removed' && d.path.includes('services'))).toBe(true);
    expect(diffs.some(d => d.kind === 'modified' && d.path.includes('palette.primary'))).toBe(true);
  });

  it('stages and records review approvals in audit trail', async () => {
    const testLog = path.resolve('tmp/test-accelerator-audit.jsonl');
    const logger = new AcceleratorAuditLogger(testLog);
    const bridge = new AcceleratorReviewBridge();

    const staged = bridge.stageForReview('app-123', 'project-apex', 3);
    expect(staged.stage).toBe('pending_human_review');

    await logger.log({
      action: 'accelerator:applied',
      acceleratorId: 'core:accounting-firm',
      projectId: 'project-apex',
      actor: 'lead-architect',
      details: { stagedApplicationId: staged.applicationId }
    });

    const approved = bridge.approveStage(staged, 'compliance-officer');
    expect(approved.stage).toBe('approved');
    expect(approved.reviewedBy).toBe('compliance-officer');

    await logger.log({
      action: 'accelerator:approved',
      acceleratorId: 'core:accounting-firm',
      projectId: 'project-apex',
      actor: 'compliance-officer',
      details: { approvedApplicationId: approved.applicationId }
    });

    const history = await logger.getHistory('project-apex');
    expect(history.length).toBe(2);
    expect(history[1].action).toBe('accelerator:approved');

    await fs.unlink(testLog).catch(() => {});
  });
});

