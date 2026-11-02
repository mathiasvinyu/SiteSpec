import { describe, it, expect } from 'vitest';
import { generateVirtualSpec } from '../src/virtual-spec.js';
import { DiffBridge } from '../src/diff-bridge.js';

describe('Virtual Spec & Diff Bridge Tests', () => {
  const baselineSpec = {
    version: '1.0.0',
    blueprints: {
      architecture: {
        pages: [{ id: 'home', title: 'Home', slug: '/' }],
        navigation: { items: [{ id: 'nav_home', label: 'Home' }] }
      },
      contentModel: { entities: [], taxonomies: [] },
      designSystem: { tokens: { colors: { primary: '#000' } } }
    }
  };

  it('generates virtual spec in memory without mutating baseline', () => {
    const operations = [
      {
        id: 'op1',
        target: 'architecture.pages',
        action: 'add' as const,
        payload: { id: 'careers', title: 'Careers', slug: '/careers' }
      }
    ];

    const virtual = generateVirtualSpec(baselineSpec, operations);

    // Virtual spec has careers page
    expect(virtual.blueprints.architecture.pages.length).toBe(2);
    expect(virtual.blueprints.architecture.pages[1].id).toBe('careers');

    // Baseline spec is strictly unmodified
    expect(baselineSpec.blueprints.architecture.pages.length).toBe(1);
  });

  it('computes diff summary from proposal operations', () => {
    const diffBridge = new DiffBridge();
    const proposal: any = {
      id: 'prop-1',
      proposedOperations: [
        { id: 'op1', target: 'architecture.pages', action: 'add', payload: { id: 'careers' } },
        { id: 'op2', target: 'designSystem.tokens.colors', action: 'modify', payload: { primary: '#111' } }
      ]
    };

    const diff = diffBridge.computeProposalDiff(baselineSpec, proposal);

    expect(diff.addedCount).toBe(1);
    expect(diff.modifiedCount).toBe(1);
    expect(diff.summaryText).toContain('+1 added');
    expect(diff.summaryText).toContain('~1 modified');
  });
});

