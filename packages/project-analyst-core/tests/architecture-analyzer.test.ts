import { describe, it, expect } from 'vitest';
import { ArchitectureAnalyzer } from '../src/analyzers/architecture-analyzer.js';
import path from 'node:path';

describe('ArchitectureAnalyzer', () => {
  it('analyzes project structure and returns rationale points with citations', async () => {
    const analyzer = new ArchitectureAnalyzer();
    const projectRoot = path.resolve(__dirname, '../../../');
    const result = await analyzer.analyze(projectRoot);

    expect(result.structureOverview).toBeDefined();
    expect(result.rationalePoints.length).toBeGreaterThan(0);
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.citations.some(c => c.type === 'SPECIFICATION')).toBe(true);
  });
});

