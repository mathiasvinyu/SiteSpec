import { z } from "zod";

export const FieldValidationRuleSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  pattern: z.string().optional(),
  errorMessage: z.string().optional()
});

export const FormOptionItemSchema = z.object({
  value: z.string(),
  label: z.string()
});

export const FormFieldSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum([
    'text', 'email', 'tel', 'number', 'select', 'radio', 'checkbox', 'textarea', 'slider', 'date'
  ]),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
  required: z.boolean(),
  validation: FieldValidationRuleSchema.optional(),
  options: z.array(FormOptionItemSchema).optional(),
  dependsOn: z.object({
    fieldId: z.string(),
    equals: z.union([z.string(), z.number(), z.boolean()])
  }).optional()
});

export const WizardStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  fields: z.array(FormFieldSpecSchema),
  conditional: z.object({
    fieldId: z.string(),
    equals: z.union([z.string(), z.number(), z.boolean()])
  }).optional()
});

export const FormSubmissionConfigSchema = z.object({
  target: z.enum(['api-route', 'webhook', 'email']),
  endpoint: z.string(),
  successMessage: z.string(),
  redirectUrl: z.string().optional()
});

export const InteractiveFormSpecSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  layout: z.enum(['single-step', 'multi-step-wizard', 'modal-flow']),
  steps: z.array(WizardStepSchema).min(1),
  submission: FormSubmissionConfigSchema,
  draftPersistence: z.boolean().optional()
});

