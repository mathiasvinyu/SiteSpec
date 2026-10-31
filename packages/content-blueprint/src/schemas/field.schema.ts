import { z } from 'zod';
import {
  CanonicalFieldTypeSchema,
  FieldValidationRulesSchema,
  SelectOptionSchema,
} from './field-types.schema.js';

export interface BaseContentField {
  key: string;
  label: string;
  field_type: z.infer<typeof CanonicalFieldTypeSchema>;
  description?: string;
  is_required: boolean;
  is_unique?: boolean;
  default_value?: any;
  validation?: z.infer<typeof FieldValidationRulesSchema>;
  options?: z.infer<typeof SelectOptionSchema>[];
  target_entity?: string; // used if field_type === 'reference'
  target_taxonomy?: string; // used if field_type === 'taxonomy_reference'
  nested_fields?: BaseContentField[];
}

export const ContentFieldSchema: z.ZodType<BaseContentField, z.ZodTypeDef, any> = z.lazy(() =>
  z.object({
    key: z
      .string()
      .min(1)
      .regex(/^[a-z][a-z0-9_]*$/, {
        message: 'Field key must be in snake_case starting with a letter',
      }),
    label: z.string().min(1),
    field_type: CanonicalFieldTypeSchema,
    description: z.string().optional(),
    is_required: z.boolean().default(false),
    is_unique: z.boolean().optional(),
    default_value: z.any().optional(),
    validation: FieldValidationRulesSchema.optional(),
    options: z.array(SelectOptionSchema).optional(),
    target_entity: z.string().optional(),
    target_taxonomy: z.string().optional(),
    nested_fields: z.array(ContentFieldSchema).optional(),
  })
);

export type ContentField = z.infer<typeof ContentFieldSchema>;
