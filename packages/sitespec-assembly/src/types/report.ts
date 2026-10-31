import { z } from 'zod';
import { ValidationDiagnostic, ValidationDiagnosticSchema } from './diagnostics.js';

export type SpecificationStatus = 'draft' | 'candidate' | 'approved' | 'archived';

export const SynthesisReportSchema = z.object({
  generatedAt: z.string(),
  siteName: z.string(),
  status: z.enum(['draft', 'candidate', 'approved', 'archived']),
  pageCount: z.number(),
  entityCount: z.number(),
  tokenCount: z.number(),
  navigationMenuCount: z.number(),
  journeyCount: z.number(),
  validationSummary: z.object({
    errors: z.number(),
    warnings: z.number(),
  }),
  provenanceSummary: z.record(z.object({
    source: z.string(),
    count: z.number(),
  })),
});

export type SynthesisReport = z.infer<typeof SynthesisReportSchema>;

export const SynthesisOptionsSchema = z.object({
  strict: z.boolean().default(true),
  allowDraftInputs: z.boolean().default(false),
  targetStatus: z.enum(['draft', 'candidate']).default('candidate'),
  overrideDefaults: z.record(z.unknown()).optional(),
});

export type SynthesisOptions = z.infer<typeof SynthesisOptionsSchema>;

export interface SynthesisResult {
  success: boolean;
  siteSpec: any | null; // Typed to SiteSpec from @sitespec/core
  report: SynthesisReport;
  diagnostics: ValidationDiagnostic[];
  contentHash: string | null;
}

