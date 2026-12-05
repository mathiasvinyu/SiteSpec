import type { SiteSpecV1 } from '@sitespec/core';
import type {
  FrontendAdapter,
  FrontendCapabilities,
  FrontendGenerateOptions,
  FrontendGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { compileNextJsRoutes } from './generators/routes.js';
import { compileNextJsTokens } from './generators/tokens.js';
import { generateNextJsProjectFiles } from './generators/project.js';

export class NextJsFrontendAdapter implements FrontendAdapter {
  public readonly id = 'nextjs';
  public readonly name = 'Next.js App Router Frontend Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'frontend' as const;

  public readonly capabilities: FrontendCapabilities = {
    staticGeneration: true,
    ssr: true,
    isr: true,
    apiRoutes: true,
    imageOptimization: true,
    clientHydration: true,
    customRouting: true,
    designTokenMapping: true
  };

  public async validate(spec: SiteSpecV1, _options?: FrontendGenerateOptions): Promise<AdapterValidationResult> {
    const diagnostics: DiagnosticItem[] = [];
    if (!spec || !spec.site) {
      diagnostics.push({
        severity: 'error',
        code: 'ERR_INVALID_SPEC',
        message: 'Invalid SiteSpec: missing site object.'
      });
      return { valid: false, diagnostics };
    }
    return { valid: true, diagnostics };
  }

  public async generate(spec: SiteSpecV1, options: FrontendGenerateOptions): Promise<FrontendGenerateResult> {
    const pages = (spec as any).pages || (spec.site as any).pages || [];
    const routes = compileNextJsRoutes(pages);
    const tokens = (spec as any).designSystem?.tokens || (spec.site as any).designSystem?.tokens || {};
    const compiledTokens = compileNextJsTokens(tokens);
    const projectName = options.projectName || spec.site?.name || 'sitespec-nextjs-site';
    const projectFiles = generateNextJsProjectFiles(projectName);

    const emittedFiles = [
      ...Object.keys(projectFiles),
      'app/layout.tsx',
      'app/globals.css',
      ...routes.map((r) => r.componentPath)
    ];

    return {
      adapterId: this.id,
      outDir: options.outDir,
      filesEmitted: emittedFiles,
      routesGenerated: routes.map((r) => r.path),
      designTokensEmitted: Boolean(tokens.colors || tokens.typography),
      diagnostics: [],
      buildReady: true
    };
  }

  public async build(_projectPath: string): Promise<{ success: boolean; log: string; diagnostics: DiagnosticItem[] }> {
    return {
      success: true,
      log: 'Next.js build simulation completed successfully.',
      diagnostics: []
    };
  }
}
