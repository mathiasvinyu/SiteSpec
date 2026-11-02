import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import { ApprovedChangeApplier } from '../src/approved-change-applier.js';
import { AuditLineageTracker } from '../src/audit-tracker.js';

describe('ApprovedChangeApplier & AuditLineageTracker Tests', () => {
  const applier = new ApprovedChangeApplier();
  const testAuditPath = '.sitespec/test-audit.jsonl';
  const tracker = new AuditLineageTracker(testAuditPath);

  const baselineSpec = {
    version: '1.0.0',
    blueprints: {
      architecture: { pages: [], navigation: { items: [] } },
      contentModel: { entities: [], taxonomies: [] },
      designSystem: { tokens: {} }
    }
  };

  afterEach(() => {
    if (fs.existsSync(testAuditPath)) {
      fs.unlinkSync(testAuditPath);
    }
  });

  it('rejects unapproved proposal application with CONSTITUTIONAL VIOLATION error', () => {
    const unapprovedProposal: any = {
      id: 'prop-draft',
      status: 'PENDING_REVIEW',
      proposedOperations: []
    };

    expect(() => {
      applier.applyApprovedChanges(unapprovedProposal, baselineSpec, 'Tester');
    }).toThrow(/CONSTITUTIONAL VIOLATION/);
  });

  it('applies approved proposal operations and increments version revision', () => {
    const approvedProposal: any = {
      id: 'prop-approved',
      status: 'APPROVED',
      proposedOperations: [
        {
          id: 'op1',
          target: 'architecture.pages',
          action: 'add',
          payload: { id: 'careers', title: 'Careers', slug: '/careers' }
        }
      ]
    };

    const result = applier.applyApprovedChanges(approvedProposal, baselineSpec, 'Lead Architect');

    expect(result.newRevisionId).toBe('rev_1.1.0');
    expect(result.appliedSpec.version).toBe('1.1.0');
    expect(result.appliedSpec.blueprints.architecture.pages.length).toBe(1);
    expect(result.operationsCount).toBe(1);
  });

  it('records complete audit lineage with sha256 hash', () => {
    const approvedProposal: any = {
      id: 'prop-approved-lineage',
      sourceRequest: 'Add careers page',
      baselineRevisionId: 'v1.0.0',
      status: 'APPROVED',
      intent: { primaryCategory: 'ARCHITECTURE_CHANGE' },
      proposedOperations: [
        { id: 'op1', target: 'architecture.pages', action: 'add', payload: { id: 'careers' } }
      ]
    };

    const record = tracker.recordApplication(approvedProposal, 'rev_1.1.0', 'Lead Architect');

    expect(record.proposalId).toBe('prop-approved-lineage');
    expect(record.sourceRequest).toBe('Add careers page');
    expect(record.reviewer).toBe('Lead Architect');
    expect(record.lineageHash).toBeDefined();
    expect(record.lineageHash.length).toBe(64); // SHA-256 length

    const stored = tracker.getAuditRecords();
    expect(stored.length).toBe(1);
    expect(stored[0].lineageHash).toBe(record.lineageHash);
  });
});

