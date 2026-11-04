import type { SiteSpecV1 } from '@sitespec/core';
import type {
  FrontendAdapter,
  FrontendCapabilities,
  FrontendGenerateOptions,
  FrontendGenerateResult,
  AdapterValidationResult,
  DiagnosticItem
} from '@sitespec/adapter-framework';
import { generateAstroSite } from '../dist/generator.js';

export class AstroFrontendAdapter implements FrontendAdapter {
  public readonly id = 'astro';
  public readonly name = 'Astro Frontend Adapter';
  public readonly version = '1.0.0';
  public readonly category = 'frontend' as const;

  public readonly capabilities: FrontendCapabilities = {
    staticGeneration: true,
    ssr: true,
    isr: false,
    apiRoutes: false,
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
    const rawResult = await generateAstroSite(spec, {
      outDir: options.outDir,
      projectName: options.projectName,
      mode: options.mode,
      debug: options.debug
    });

    const diagnostics: DiagnosticItem[] = (rawResult.diagnostics || []).map((d) => ({
      severity: d.level,
      code: d.code,
      message: d.message,
      target: d.path
    }));

    return {
      adapterId: this.id,
      outDir: rawResult.outDir,
      filesEmitted: rawResult.filesWritten,
      routesGenerated: rawResult.routesGenerated,
      designTokensEmitted: true,
      diagnostics,
      buildReady: rawResult.success
    };
  }
}

