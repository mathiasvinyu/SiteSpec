import { describe, it, expect } from 'vitest';
import { ImpactAnalyzer } from '../../packages/impact-analysis/src/index.js';
import type { ChangeSet } from '../../packages/change-analysis/src/index.js';

describe('ImpactAnalyzer & Blast Radius Rules', () => {
  const analyzer = new ImpactAnalyzer();

  it('evaluates downstream ACF, WPGraphQL, and Astro impacts for removed entity', () => {
    const mockChangeSet: ChangeSet = {
      sourceVersion: 'v1.0.0',
      targetVersion: 'v2.0.0',
      timestamp: new Date().toISOString(),
      changes: [
        {
          id: 'ch_rem_entity',
          type: 'REMOVED',
          category: 'CONTENT_ENTITY',
          path: 'content.entities.Testimonial',
          identifier: 'Testimonial',
          label: 'Entity: Testimonial'
        }
      ],
      stats: { total: 1, added: 0, removed: 1, modified: 0, moved: 0, renamed: 0 }
    };

    const report = analyzer.analyze(mockChangeSet);
    expect(report.summary.hasBreakingChanges).toBe(true);
    expect(report.summary.criticalCount).toBeGreaterThanOrEqual(1);
    expect(report.items.some(i => i.target === 'WPGRAPHQL_SCHEMA' && i.breaking)).toBe(true);
  });

  it('evaluates page addition impact with non-breaking Astro routing action', () => {
    const mockChangeSet: ChangeSet = {
      sourceVersion: 'v1.0.0',
      targetVersion: 'v2.0.0',
      timestamp: new Date().toISOString(),
      changes: [
        {
          id: 'ch_add_page',
          type: 'ADDED',
          category: 'ARCHITECTURE_PAGE',
          path: 'architecture.pages.careers',
          identifier: 'careers',
          label: 'Page: Careers'
        }
      ],
      stats: { total: 1, added: 1, removed: 0, modified: 0, moved: 0, renamed: 0 }
    };

    const report = analyzer.analyze(mockChangeSet);
    expect(report.summary.hasBreakingChanges).toBe(false);
    expect(report.items.some(i => i.target === 'ASTRO_PAGE_TEMPLATE')).toBe(true);
  });
});

