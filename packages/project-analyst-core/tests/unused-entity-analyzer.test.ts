import { describe, it, expect } from 'vitest';
import { UnusedEntityAnalyzer } from '../src/analyzers/unused-entity-analyzer.js';
import path from 'node:path';

describe('UnusedEntityAnalyzer', () => {
  it('scans content models and blueprints to find unused entities', async () => {
    const analyzer = new UnusedEntityAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot);

    expect(result.summary).toBeDefined();
    expect(result.summary.totalEntitiesChecked).toBeGreaterThanOrEqual(0);
  });
});

