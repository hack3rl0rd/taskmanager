import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications, useUnreadCount, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/hooks/useTasks';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Notification } from '@/types';

const notificationIcons: Record<string, string> = {
  NEW_TASK: '🆕',
  TASK_UPDATED: '📝',
  DEADLINE_REJECTED: '❌',
  DEADLINE_APPROVED: '✅',
  CHAT_MESSAGE: '💬',
  TASK_ASSIGNED: '👤',
  TASK_CLAIMED: '🙋',
  TASK_COMPLETED: '🎉',
  UPDATE_REQUESTED: '📤',
  DEADLINE_PROPOSAL: '⏰',
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const { data: notifications = [] } = useNotifications();
  const { data: unreadCountData } = useUnreadCount();
  const unreadCount = unreadCountData?.count ?? 0;
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const handleMarkRead = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    markRead.mutate(id);
  };

  const handleMarkAllRead = (e: React.MouseEvent) => {
    e.preventDefault();
    markAllRead.mutate();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-muted transition-colors"
      >
        <Bell className="w-4 h-4 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-border bg-card shadow-xl z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-[10px] text-primary hover:text-primary/80 transition-colors"
                >
                  <CheckCheck className="w-3 h-3" /> Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.slice(0, 20).map((n: Notification) => (
                  <div
                    key={n.id}
                    className={cn(
                      'px-4 py-3 hover:bg-muted/50 transition-colors relative group',
                      !n.isRead && 'bg-muted/30'
                    )}
                  >
                    {!n.isRead && (
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                    )}
                    <div className="pl-2">
                      <div className="flex items-start gap-2">
                        <span className="text-sm shrink-0 mt-0.5">
                          {notificationIcons[n.type] || '📢'}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            'text-xs leading-relaxed',
                            n.isRead ? 'text-muted-foreground' : 'text-foreground font-medium'
                          )}>
                            {n.content}
                          </p>
                          {n.taskId && (
                            <Link
                              to={`/tasks/${n.taskId}`}
                              onClick={() => setOpen(false)}
                              className="text-[10px] text-primary hover:underline mt-1 block"
                            >
                              View task →
                            </Link>
                          )}
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.isRead && (
                          <button
                            onClick={(e) => handleMarkRead(e, n.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted transition-all"
                            title="Mark as read"
                          >
                            <Check className="w-3 h-3 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
