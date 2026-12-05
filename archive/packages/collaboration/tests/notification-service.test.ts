import { describe, it, expect, beforeEach } from 'vitest';
import { NotificationService, ReminderService } from '../src/services/notification-service.js';

describe('NotificationService & ReminderService', () => {
  let notifService: NotificationService;
  let reminderService: ReminderService;

  beforeEach(() => {
    notifService = new NotificationService();
    reminderService = new ReminderService(notifService);
  });

  it('dispatches notifications and marks them as read', () => {
    const notif = notifService.dispatch({
      recipientUserId: 'user-carol',
      sessionId: 'sess-1',
      type: 'Review Requested',
      title: 'Review Requested',
      message: 'Please review Storefront Architecture'
    });

    const userNotifs = notifService.getForUser('user-carol');
    expect(userNotifs).toHaveLength(1);
    expect(userNotifs[0].read).toBe(false);

    notifService.markAsRead(notif.notificationId);
    expect(notifService.getForUser('user-carol')[0].read).toBe(true);
  });

  it('sends reminders for pending approvers', () => {
    reminderService.checkPendingApprovals('sess-1', ['user-carol', 'user-dave'], 'Storefront Arch');
    expect(notifService.getForUser('user-carol')).toHaveLength(1);
    expect(notifService.getForUser('user-dave')).toHaveLength(1);
  });
});

