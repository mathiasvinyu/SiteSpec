import { validateSiteSpec } from '@sitespec/core';
import type { BlueprintBundle } from '../types/bundle.js';
import type { SynthesisOptions, SynthesisResult, SynthesisReport } from '../types/report.js';
import { mapBusinessProfile } from '../mapping/business.mapper.js';
import { mapArchitectureBlueprint } from '../mapping/architecture.mapper.js';
import { mapContentModelBlueprint } from '../mapping/content.mapper.js';
import { mapDesignSystemBlueprint } from '../mapping/design.mapper.js';
import { normalizeSiteSpec } from './normalizer.js';
import { computeCanonicalHash } from './canonical-hash.js';
import { ProvenanceTracker } from '../provenance/provenance-tracker.js';
import type { CrossValidator } from '../validation/cross-validator.js';

export class SiteSpecAssembler {
  private crossValidator?: CrossValidator;

  constructor(crossValidator?: CrossValidator) {
    this.crossValidator = crossValidator;
  }

  setCrossValidator(validator: CrossValidator) {
    this.crossValidator = validator;
  }

  assemble(bundle: BlueprintBundle, options?: Partial<SynthesisOptions>): SynthesisResult {
    const opts: SynthesisOptions = {
      strict: options?.strict ?? true,
      allowDraftInputs: options?.allowDraftInputs ?? false,
      targetStatus: options?.targetStatus ?? 'candidate',
      overrideDefaults: options?.overrideDefaults,
    };

    const tracker = new ProvenanceTracker();
    const diagnostics: any[] = [];

    // 1. Pre-synthesis cross-validation
    if (this.crossValidator) {
      const crossRes = this.crossValidator.validate(bundle);
      diagnostics.push(...crossRes.diagnostics);
      if (!crossRes.valid && opts.strict) {
        return {
          success: false,
          siteSpec: null,
          report: {
            generatedAt: new Date().toISOString(),
            siteName: bundle.businessProfile?.overview?.name || 'Unknown',
            status: opts.targetStatus,
            pageCount: 0,
            entityCount: 0,
            tokenCount: 0,
            navigationMenuCount: 0,
            journeyCount: 0,
            validationSummary: {
              errors: diagnostics.filter((d) => d.severity === 'error').length,
              warnings: diagnostics.filter((d) => d.severity === 'warning').length,
            },
            provenanceSummary: tracker.getSummary(),
          },
          diagnostics,
          contentHash: null,
        };
      }
    }

    // 2. Execute mappings
    const { site, business } = mapBusinessProfile(bundle.businessProfile, tracker);
    const arch = mapArchitectureBlueprint(bundle.architectureBlueprint, tracker);
    const content = mapContentModelBlueprint(bundle.contentModelBlueprint, tracker);
    const designSystem = mapDesignSystemBlueprint(bundle.designSystemBlueprint, tracker);

    // Merge goals
    const mergedGoals = [...(site as any).goals || [], ...arch.goals || []];

    // Canonical status: core expects 'draft' | 'in_review' | 'approved' | 'archived'
    const statusForCore = opts.targetStatus === 'candidate' ? 'in_review' : opts.targetStatus;

    const createdAt = bundle.metadata?.createdAt || '2026-10-31T00:00:00.000Z';
    const updatedAt = bundle.metadata?.createdAt || '2026-10-31T00:00:00.000Z';

    const rawSpec: any = {
      $schema: 'https://schemas.sitespec.org/v1/sitespec.schema.json',
      specVersion: '1.0.0',
      metadata: {
        id: `sitespec-${site.id}`,
        version: '1.0.0',
        status: statusForCore,
        createdAt,
        updatedAt,
        authors: [
          {
            name: 'SiteSpec Generator v1',
            role: 'Specification Architect',
          },
        ],
        description: `Synthesized canonical SiteSpec for ${site.name}`,
      },
      site: {
        id: site.id,
        name: site.name,
        tagline: site.tagline,
        primaryDomain: site.primaryDomain,
        locales: site.locales,
        audiences: site.audiences,
        goals: mergedGoals.length > 0 ? mergedGoals : [
          {
            id: 'primary-contact',
            name: 'Contact Intake',
            priority: 'primary',
            targetPageId: arch.pages[0]?.id || 'page-home',
          },
        ],
        seo: site.seo,
        compliance: site.compliance,
      },
      business,
      designSystem,
      contentModel: {
        taxonomies: content.taxonomies,
        contentTypes: content.contentTypes,
        relationships: content.relationships,
      },
      pageTemplates: arch.pageTemplates,
      pages: arch.pages,
      navigation: arch.navigation,
    };

    // 3. Normalize AST
    const normalized = normalizeSiteSpec(rawSpec);

    // 4. Compute temporary canonical hash
    const initialHash = computeCanonicalHash(normalized);
    normalized.metadata.contentHash = `sha256:${initialHash}`;

    // 5. Downstream validation check
    const valResult = validateSiteSpec(normalized, { verifyContentHash: false });
    if (!valResult.valid) {
      for (const err of valResult.errors) {
        diagnostics.push({
          code: err.code,
          severity: 'error',
          message: err.message,
          sourceBlueprint: 'architecture',
          path: err.path,
          remediation: err.suggestion,
        });
      }
    }
    for (const warn of valResult.warnings) {
      diagnostics.push({
        code: warn.code,
        severity: 'warning',
        message: warn.message,
        sourceBlueprint: 'architecture',
        path: warn.path,
        remediation: warn.suggestion,
      });
    }

    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;

    const finalHash = computeCanonicalHash(normalized);
    normalized.metadata.contentHash = `sha256:${finalHash}`;

    const report: SynthesisReport = {
      generatedAt: normalized.metadata.createdAt,
      siteName: normalized.site.name,
      status: opts.targetStatus,
      pageCount: normalized.pages.length,
      entityCount: normalized.contentModel.contentTypes.length,
      tokenCount: Object.keys(normalized.designSystem.colors.semantic.light || {}).length,
      navigationMenuCount: normalized.navigation.length,
      journeyCount: arch.journeys.length,
      validationSummary: {
        errors: errorCount,
        warnings: warningCount,
      },
      provenanceSummary: tracker.getSummary(),
    };

    return {
      success: errorCount === 0,
      siteSpec: errorCount === 0 || !opts.strict ? normalized : null,
      report,
      diagnostics,
      contentHash: `sha256:${finalHash}`,
    };
  }
}
