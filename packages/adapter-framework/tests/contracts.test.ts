import { describe, it, expect } from 'vitest';
import { createValidResult, createInvalidResult, createDiagnostic } from '../src/index.js';
import type { FrontendAdapter, CMSAdapter, DeploymentAdapter } from '../src/index.js';

describe('Adapter Framework Base Types & Validation', () => {
  it('creates valid and invalid validation results properly', () => {
    const valid = createValidResult();
    expect(valid.valid).toBe(true);
    expect(valid.diagnostics).toEqual([]);

    const diag = createDiagnostic('error', 'ERR_UNSUPPORTED', 'Feature not supported', { target: 'ssr' });
    const invalid = createInvalidResult([diag]);
    expect(invalid.valid).toBe(false);
    expect(invalid.diagnostics.length).toBe(1);
    expect(invalid.diagnostics[0].code).toBe('ERR_UNSUPPORTED');
    expect(invalid.diagnostics[0].target).toBe('ssr');
  });

  it('verifies type structural adherence for FrontendAdapter', () => {
    const mockFrontend: FrontendAdapter = {
      id: 'mock-fe',
      name: 'Mock Frontend',
      version: '1.0.0',
      category: 'frontend',
      capabilities: {
        staticGeneration: true,
        ssr: false,
        isr: false,
        apiRoutes: false,
        imageOptimization: true,
        clientHydration: true,
        customRouting: true,
        designTokenMapping: true
      },
      async validate() {
        return createValidResult();
      },
      async generate() {
        return {
          adapterId: 'mock-fe',
          outDir: './dist',
          filesEmitted: [],
          routesGenerated: [],
          designTokensEmitted: true,
          diagnostics: [],
          buildReady: true
        };
      }
    };
    expect(mockFrontend.category).toBe('frontend');
    expect(mockFrontend.capabilities.staticGeneration).toBe(true);
  });
});

