import { z } from 'zod';

export const ValidationDiagnosticSchema = z.object({
  code: z.string(),
  severity: z.enum(['error', 'warning']),
  message: z.string(),
  sourceBlueprint: z.enum(['business', 'architecture', 'content', 'design']),
  path: z.string(),
  remediation: z.string().optional(),
});

export type ValidationDiagnostic = z.infer<typeof ValidationDiagnosticSchema>;

export const CrossValidationResultSchema = z.object({
  valid: z.boolean(),
  diagnostics: z.array(ValidationDiagnosticSchema),
  stats: z.object({
    pagesChecked: z.number(),
    entitiesChecked: z.number(),
    tokensChecked: z.number(),
    routesChecked: z.number(),
  }),
});

export type CrossValidationResult = z.infer<typeof CrossValidationResultSchema>;

