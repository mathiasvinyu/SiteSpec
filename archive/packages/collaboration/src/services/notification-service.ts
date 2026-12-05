import { Notification, NotificationType, NotificationSchema } from '../models/notification.js';

export interface DispatchNotificationInput {
  recipientUserId: string;
  sessionId: string;
  type: NotificationType;
  title: string;
  message: string;
}

export class NotificationService {
  private notifications: Notification[] = [];

  public dispatch(input: DispatchNotificationInput): Notification {
    const notification: Notification = {
      notificationId: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      recipientUserId: input.recipientUserId,
      sessionId: input.sessionId,
      type: input.type,
      title: input.title,
      message: input.message,
      createdAt: new Date().toISOString(),
      read: false
    };

    NotificationSchema.parse(notification);
    this.notifications.push(notification);
    return notification;
  }

  public getForUser(userId: string): Notification[] {
    return this.notifications.filter((n) => n.recipientUserId === userId);
  }

  public markAsRead(notificationId: string): boolean {
    const n = this.notifications.find((item) => item.notificationId === notificationId);
    if (n) {
      n.read = true;
      return true;
    }
    return false;
  }
}

export class ReminderService {
  constructor(private notificationService: NotificationService) {}

  public checkPendingApprovals(sessionId: string, pendingApproverIds: string[], sessionTitle: string) {
    for (const approverId of pendingApproverIds) {
      this.notificationService.dispatch({
        recipientUserId: approverId,
        sessionId,
        type: 'Approval Required',
        title: 'Pending Approval Reminder',
        message: `Your approval is required to conclude review session: ${sessionTitle}`
      });
    }
  }
}

