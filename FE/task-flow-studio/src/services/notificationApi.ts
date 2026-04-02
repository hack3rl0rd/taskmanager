import api from './api';
import type { Notification } from '@/types';

export const notificationApi = {
  getAll: () =>
    api.get<Notification[]>('/notifications').then((r) => r.data),

  getUnread: () =>
    api.get<Notification[]>('/notifications/unread').then((r) => r.data),

  getUnreadCount: () =>
    api.get<{ count: number }>('/notifications/unread/count').then((r) => r.data),

  markAsRead: (id: string) =>
    api.patch(`/notifications/${id}/read`).then((r) => r.data),

  markAllAsRead: () =>
    api.post('/notifications/read-all').then((r) => r.data),
};
