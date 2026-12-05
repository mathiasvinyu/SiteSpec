import { z } from 'zod';

export const NotificationTypeSchema = z.enum([
  'Review Requested',
  'Mentioned',
  'Approval Required',
  'Changes Requested',
  'Thread Resolved',
  'Session Closed'
]);

export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationSchema = z.object({
  notificationId: z.string().min(1),
  recipientUserId: z.string().min(1),
  sessionId: z.string().min(1),
  type: NotificationTypeSchema,
  title: z.string().min(1),
  message: z.string().min(1),
  createdAt: z.string(),
  read: z.boolean().default(false)
});

export type Notification = z.infer<typeof NotificationSchema>;

