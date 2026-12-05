import { z } from 'zod';
import { ReviewThreadSchema } from './comment.js';

export const AnnotationTargetTypeSchema = z.enum([
  'page',
  'entity',
  'relationship',
  'taxonomy',
  'journey',
  'design_token',
  'sitespec_section',
  'change_proposal'
]);

export type AnnotationTargetType = z.infer<typeof AnnotationTargetTypeSchema>;

export const ReviewAnnotationSchema = z.object({
  annotationId: z.string().min(1),
  sessionId: z.string().min(1),
  targetType: AnnotationTargetTypeSchema,
  targetKey: z.string().min(1), // e.g. "pages/home", "entities/Order/fields/total"
  artifactVersion: z.string().optional(),
  title: z.string().optional(),
  thread: ReviewThreadSchema,
  createdAt: z.string(),
  updatedAt: z.string()
});

export type ReviewAnnotation = z.infer<typeof ReviewAnnotationSchema>;

