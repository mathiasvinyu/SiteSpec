import { z } from 'zod';

export const CanonicalFieldTypeSchema = z.enum([
  'string',
  'text',
  'rich_text',
  'number',
  'boolean',
  'date',
  'datetime',
  'email',
  'url',
  'phone',
  'media',
  'select',
  'multiselect',
  'reference',
  'taxonomy_reference',
  'object',
  'array',
]);

export type CanonicalFieldType = z.infer<typeof CanonicalFieldTypeSchema>;

export const SelectOptionSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export type SelectOption = z.infer<typeof SelectOptionSchema>;

export const FieldValidationRulesSchema = z.object({
  min_length: z.number().int().nonnegative().optional(),
  max_length: z.number().int().positive().optional(),
  min_value: z.number().optional(),
  max_value: z.number().optional(),
  pattern: z.string().optional(),
  allowed_mime_types: z.array(z.string()).optional(),
  max_file_size_bytes: z.number().int().positive().optional(),
});

export type FieldValidationRules = z.infer<typeof FieldValidationRulesSchema>;

