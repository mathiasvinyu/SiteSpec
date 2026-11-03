import { describe, it, expect } from 'vitest';
import { BlockedApprovalAnalyzer } from '../src/analyzers/blocked-approval-analyzer.js';
import path from 'node:path';

describe('BlockedApprovalAnalyzer', () => {
  it('detects blocked approvals and unresolved review cycles', async () => {
    const analyzer = new BlockedApprovalAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot);

    expect(result.summary).toBeDefined();
    expect(result.blockedCycles).toBeInstanceOf(Array);
  });
});

