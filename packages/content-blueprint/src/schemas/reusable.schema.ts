import { z } from 'zod';
import { ContentFieldSchema } from './field.schema.js';

export const ReusableContentBlockSchema = z.object({
  block_id: z.string().min(1),
  display_name: z.string().min(1),
  description: z.string().min(1),
  bound_entity: z.string().optional(),
  static_fields: z.array(ContentFieldSchema).optional(),
  used_on_pages: z.array(z.string().min(1)).min(1),
});

export type ReusableContentBlock = z.infer<typeof ReusableContentBlockSchema>;

