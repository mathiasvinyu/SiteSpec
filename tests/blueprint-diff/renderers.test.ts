import { describe, it, expect } from 'vitest';
import { BlueprintDiffService } from '../../packages/blueprint-diff/src/index.js';

describe('BlueprintDiffService & HTML/Terminal Renderers', () => {
  const service = new BlueprintDiffService();

  const specA = {
    schemaVersion: '1.0.0',
    architecture: {
      pages: [{ slug: 'home', title: 'Home' }]
    },
    design: {
      tokens: {
        colors: { primary: '#004AAD' }
      }
    }
  };

  const specB = {
    schemaVersion: '1.1.0',
    architecture: {
      pages: [
        { slug: 'home', title: 'Home' },
        { slug: 'pricing', title: 'Pricing' }
      ]
    },
    design: {
      tokens: {
        colors: { primary: '#005BFF' }
      }
    }
  };

  it('produces full report with changes, impact, and summary', () => {
    const report = service.compare(specA, specB);
    expect(report.changeSet.stats.added).toBeGreaterThanOrEqual(1);
    expect(report.changeSet.stats.modified).toBeGreaterThanOrEqual(1);
    expect(report.summary.headline).toBeDefined();
  });

  it('renders interactive HTML and formatted terminal text', () => {
    const report = service.compare(specA, specB);
    const html = service.renderHtml(report);
    const terminal = service.renderTerminal(report);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Downstream Architectural Blast Radius');
    expect(terminal).toContain('SITESPEC BLUEPRINT DIFF');
  });
});

