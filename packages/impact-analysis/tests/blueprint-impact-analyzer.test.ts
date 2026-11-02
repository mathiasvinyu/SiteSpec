import { describe, it, expect } from 'vitest';
import { BlueprintImpactAnalyzer } from '../src/blueprint-impact-analyzer.js';

describe('BlueprintImpactAnalyzer Tests', () => {
  const analyzer = new BlueprintImpactAnalyzer();

  it('accurately identifies affected blueprints and counts for Careers proposal', () => {
    const proposal = {
      id: 'prop-careers-1',
      baselineRevisionId: 'v1.0.0',
      proposedOperations: [
        { id: 'op1', target: 'architecture.pages', action: 'add', payload: { id: 'careers' } },
        { id: 'op2', target: 'architecture.navigation.items', action: 'add', payload: { label: 'Careers' } },
        { id: 'op3', target: 'contentModel.entities', action: 'add', payload: { id: 'jobListing', name: 'Job Listing' } },
        { id: 'op4', target: 'contentModel.taxonomies', action: 'add', payload: { id: 'jobDepartment' } }
      ]
    };

    const report = analyzer.analyzeProposalImpact(proposal);

    expect(report.proposalId).toBe('prop-careers-1');
    expect(report.blueprints.architecture.state).toBe('MODIFIED');
    expect(report.blueprints.architecture.changeCount).toBe(2);
    expect(report.blueprints.contentModel.state).toBe('MODIFIED');
    expect(report.blueprints.contentModel.changeCount).toBe(2);
    expect(report.blueprints.designSystem.state).toBe('UNCHANGED');
    expect(report.blueprints.businessProfile.state).toBe('UNCHANGED');

    expect(report.siteSpecDelta.pagesAdded).toBe(1);
    expect(report.siteSpecDelta.entitiesAdded).toBe(1);

    // Downstream targets should include ACF and Astro templates
    const downstreamTargets = report.downstreamImpacts.map(i => i.target);
    expect(downstreamTargets).toContain('ACF_FIELD_GROUP');
    expect(downstreamTargets).toContain('WPGRAPHQL_SCHEMA');
    expect(downstreamTargets).toContain('ASTRO_PAGE_TEMPLATE');
    expect(downstreamTargets).toContain('NAVIGATION_MENU');
    expect(report.hasBreakingChanges).toBe(false);
  });

  it('flags breaking changes when pages or entities are removed', () => {
    const proposal = {
      id: 'prop-remove-blog',
      baselineRevisionId: 'v1.0.0',
      proposedOperations: [
        { id: 'op1', target: 'architecture.pages', action: 'remove', payload: { id: 'blog', slug: '/blog' } },
        { id: 'op2', target: 'contentModel.entities', action: 'remove', payload: { id: 'post' } }
      ]
    };

    const report = analyzer.analyzeProposalImpact(proposal);

    expect(report.siteSpecDelta.pagesRemoved).toBe(1);
    expect(report.siteSpecDelta.entitiesRemoved).toBe(1);
    expect(report.hasBreakingChanges).toBe(true);

    const criticalItems = report.downstreamImpacts.filter(i => i.breaking);
    expect(criticalItems.length).toBeGreaterThanOrEqual(1);
  });
});

