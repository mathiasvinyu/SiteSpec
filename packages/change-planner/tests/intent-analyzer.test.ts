import { describe, it, expect } from 'vitest';
import { IntentAnalysisEngine } from '../src/intent-analyzer.js';

describe('IntentAnalysisEngine Benchmark Tests', () => {
  const engine = new IntentAnalysisEngine();

  it('classifies "Add a Careers page with job listings" as MULTI_BLUEPRINT_CHANGE', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-1',
      prompt: 'Add a Careers page with job listings and department categories',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('MULTI_BLUEPRINT_CHANGE');
    expect(res.targetDomains).toContain('PAGES');
    expect(res.targetDomains).toContain('CONTENT_ENTITIES');
    expect(res.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it('classifies "Add office locations for Sydney and London" as MULTI_BLUEPRINT_CHANGE', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-2',
      prompt: 'Add office locations for Sydney and London',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('MULTI_BLUEPRINT_CHANGE');
    expect(res.targetDomains).toContain('CONTENT_ENTITIES');
  });

  it('classifies "Make the design feel more premium with darker colors" as DESIGN_CHANGE', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-3',
      prompt: 'Make the design feel more premium with darker colors and serif typography',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('DESIGN_CHANGE');
    expect(res.targetDomains).toContain('DESIGN_TOKENS');
  });

  it('classifies "Add frequently asked questions to the services page" as CONTENT_CHANGE', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-4',
      prompt: 'Add frequently asked questions to the services page',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('CONTENT_CHANGE');
    expect(res.targetDomains).toContain('CONTENT_ENTITIES');
  });

  it('classifies "Remove the blog and all articles" as MULTI_BLUEPRINT_CHANGE', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-5',
      prompt: 'Remove the blog and all article posts',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('MULTI_BLUEPRINT_CHANGE');
    expect(res.targetDomains).toContain('PAGES');
  });

  it('detects ambiguous requests like "make it better"', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-6',
      prompt: 'make it better',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('AMBIGUOUS');
    expect(res.ambiguities).toBeDefined();
    expect(res.suggestedClarifications?.length).toBeGreaterThan(0);
  });

  it('detects out-of-scope requests like "deploy to AWS directly"', async () => {
    const res = await engine.analyzeIntent({
      id: 'req-7',
      prompt: 'deploy to AWS directly right now',
      baselineRevisionId: 'v1.0.0',
      createdAt: new Date().toISOString()
    });

    expect(res.primaryCategory).toBe('OUT_OF_SCOPE');
    expect(res.ambiguities).toBeDefined();
  });
});

