import { z } from 'zod';

export const CommentTypeSchema = z.enum([
  'comment',
  'reply',
  'question',
  'decision_note',
  'review_note'
]);

export type CommentType = z.infer<typeof CommentTypeSchema>;

export const ThreadStatusSchema = z.enum([
  'open',
  'in_discussion',
  'resolved',
  'closed'
]);

export type ThreadStatus = z.infer<typeof ThreadStatusSchema>;

export const ReviewCommentSchema = z.object({
  commentId: z.string().min(1),
  threadId: z.string().min(1),
  sessionId: z.string().min(1),
  parentCommentId: z.string().optional(),
  authorId: z.string().min(1),
  authorName: z.string().min(1),
  authorRole: z.string().default('Reviewer'),
  type: CommentTypeSchema,
  content: z.string().min(1),
  createdAt: z.string(),
  updatedAt: z.string().optional()
});

export type ReviewComment = z.infer<typeof ReviewCommentSchema>;

export const ReviewThreadSchema = z.object({
  threadId: z.string().min(1),
  sessionId: z.string().min(1),
  title: z.string().optional(),
  status: ThreadStatusSchema,
  createdBy: z.string().min(1),
  createdAt: z.string(),
  resolvedBy: z.string().optional(),
  resolvedAt: z.string().optional(),
  resolutionNote: z.string().optional(),
  comments: z.array(ReviewCommentSchema).default([])
});

export type ReviewThread = z.infer<typeof ReviewThreadSchema>;

