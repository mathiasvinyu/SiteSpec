import { z } from 'zod';

export const DecisionSchema = z.enum(['pending', 'approved', 'rejected', 'blocked']);
export type Decision = z.infer<typeof DecisionSchema>;

export const ApproverVoteSchema = z.object({
  userId: z.string().min(1),
  displayName: z.string().min(1),
  role: z.string(),
  decision: DecisionSchema,
  notes: z.string().optional(),
  timestamp: z.string().optional()
});

export type ApproverVote = z.infer<typeof ApproverVoteSchema>;

export const SessionApprovalProjectionSchema = z.object({
  sessionId: z.string().min(1),
  proposalId: z.string().optional(),
  overallStatus: DecisionSchema,
  requiredApprovals: z.number().int().positive().default(1),
  votes: z.array(ApproverVoteSchema).default([]),
  pendingApprovers: z.array(z.string()).default([]),
  updatedAt: z.string()
});

export type SessionApprovalProjection = z.infer<typeof SessionApprovalProjectionSchema>;

