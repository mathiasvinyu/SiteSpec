import { validateSiteSpec } from '@sitespec/core';
import type { BlueprintBundle, SynthesisOptions, SynthesisResult } from '../types/index.js';
import { CrossValidator } from '../validation/cross-validator.js';
import { ProvenanceTracker } from '../provenance/provenance-tracker.js';
import { mapBusinessProfile } from '../mapping/business.mapper.js';
import { mapArchitectureBlueprint } from '../mapping/architecture.mapper.js';
import { mapContentModelBlueprint } from '../mapping/content.mapper.js';
import { mapDesignSystemBlueprint } from '../mapping/design.mapper.js';
import { normalizeSiteSpec } from './ast-normalizer.js';
import { computeCanonicalHash } from './canonical-hasher.js';

export class SiteSpecAssembler {
  private crossValidator: CrossValidator;

  constructor(crossValidator?: CrossValidator) {
    this.crossValidator = crossValidator || new CrossValidator();
  }

  assemble(bundle: BlueprintBundle, options?: Partial<SynthesisOptions>): SynthesisResult {
    const opts: SynthesisOptions = {
      targetStatus: 'candidate',
      strictValidation: false,
      generateDiff: false,
      outputFormat: 'json',
      ...options,
    };

    const tracker = new ProvenanceTracker();
    const startTime = Date.now();

    // 1. Cross-blueprint semantic validation
    const diagnostics = this.crossValidator.validate(bundle);
    const hasFatal = diagnostics.some((d) => d.severity === 'error');

    if (hasFatal && opts.strictValidation) {
      return {
        success: false,
        siteSpec: null,
        report: {
          synthesisId: `synth-${Date.now()}`,
          timestamp: new Date().toISOString(),
          durationMs: Date.now() - startTime,
          sourceBlueprints: bundle.metadata?.sourceLocations || {},
          pageCount: 0,
          contentTypeCount: 0,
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

    // 2. Execute mappings
    const { site, business } = mapBusinessProfile(bundle.businessProfile, tracker);
    const arch = mapArchitectureBlueprint(bundle.architectureBlueprint, tracker);
    const content = mapContentModelBlueprint(bundle.contentModelBlueprint, tracker);
    const designSystem = mapDesignSystemBlueprint(bundle.designSystemBlueprint, tracker);

    // Merge goals
    const mergedGoals = [...((site as any).goals || []), ...(arch.goals || [])];

    // Canonical status: core expects 'draft' | 'in_review' | 'approved' | 'archived'
    const statusForCore = opts.targetStatus === 'candidate' ? 'in_review' : opts.targetStatus;

    const createdAt = bundle.metadata?.createdAt || '2026-10-31T00:00:00.000Z';
    const updatedAt = bundle.metadata?.createdAt || '2026-10-31T00:00:00.000Z';

    const defaultForms = [
      {
        id: 'form-discovery-request',
        name: 'Discovery & Consultation Request',
        intent: 'contactInquiry' as const,
        fields: [
          { id: 'fullName', label: 'Full Name', type: 'shortText' as const, required: true },
          { id: 'workEmail', label: 'Work Email', type: 'shortText' as const, required: true },
          { id: 'inquiryDetails', label: 'Inquiry Details', type: 'longText' as const, required: true },
        ],
        consent: {
          required: true,
          label: 'I agree to the privacy policy and consent to consultation processing.',
        },
        submissionPolicy: {
          submitButtonLabel: 'Submit Consultation Request',
          successMessage: 'Thank you for reaching out. A partner will contact you shortly.',
          spamProtectionLevel: 'standard' as const,
        },
      },
    ];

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
      forms: [
        {
          id: "form-discovery-request",
          name: "Discovery and Consultation Request",
          intent: "contactInquiry",
          fields: [
            { id: "fullName", label: "Full Name", type: "shortText", required: true },
            { id: "workEmail", label: "Work Email", type: "shortText", required: true },
            { id: "inquiryDetails", label: "Inquiry Details", type: "longText", required: true }
          ],
          consent: {
            required: true,
            label: "I agree to the privacy policy and consent to consultation processing."
          },
          submissionPolicy: {
            submitButtonLabel: "Submit Consultation Request",
            successMessage: "Thank you for reaching out. A partner will contact you shortly.",
            spamProtectionLevel: "standard"
          }
        }
      ],
      forms: defaultForms,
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

    const isSuccess = !diagnostics.some((d) => d.severity === 'error');

    return {
      success: isSuccess,
      siteSpec: isSuccess ? normalized : null,
      report: {
        synthesisId: `synth-${Date.now()}`,
        timestamp: new Date().toISOString(),
        durationMs: Date.now() - startTime,
        sourceBlueprints: bundle.metadata?.sourceLocations || {},
        pageCount: normalized.pages.length,
        contentTypeCount: normalized.contentModel?.contentTypes?.length || 0,
        navigationMenuCount: normalized.navigation.length,
        journeyCount: (arch.journeys || []).length,
        validationSummary: {
          errors: diagnostics.filter((d) => d.severity === 'error').length,
          warnings: diagnostics.filter((d) => d.severity === 'warning').length,
        },
        provenanceSummary: tracker.getSummary(),
      },
      diagnostics,
      contentHash: isSuccess ? normalized.metadata.contentHash : null,
    };
  }
}
