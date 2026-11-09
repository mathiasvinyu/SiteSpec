import { z } from "zod";

export const HeaderRuleSchema = z.object({
  path: z.string(),
  headers: z.record(z.string())
});

export const RedirectRuleSchema = z.object({
  from: z.string(),
  to: z.string(),
  status: z.number().optional()
});

export const SecretBindingSchema = z.object({
  key: z.string(),
  source: z.enum(['env', 'secret-store']),
  required: z.boolean()
});

export const QualityBudgetSpecSchema = z.object({
  performance: z.number().min(0).max(100).default(95),
  accessibility: z.number().min(0).max(100).default(100),
  bestPractices: z.number().min(0).max(100).default(95),
  seo: z.number().min(0).max(100).default(100),
  maxBundleSizeKb: z.number().optional()
});

export const DeploymentProfileSpecSchema = z.object({
  id: z.string(),
  provider: z.enum(['cloudflare-pages', 'vercel', 'netlify']),
  environment: z.enum(['development', 'preview', 'production']),
  outputDir: z.string().default('dist'),
  customDomains: z.array(z.string()).optional(),
  headers: z.array(HeaderRuleSchema).optional(),
  redirects: z.array(RedirectRuleSchema).optional(),
  secretBindings: z.array(SecretBindingSchema).optional(),
  qualityBudget: QualityBudgetSpecSchema.optional()
});

