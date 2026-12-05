'use client';

import { Notification, NotificationPriority } from '@/lib/notifications-api';
import { useNotifications } from '@/lib/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
  onClick?: () => void;
}

export function NotificationItem({ notification, onClick }: NotificationItemProps) {
  const { markAsRead } = useNotifications();

  const handleClick = () => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    onClick?.();
  };

  const priorityStyles = {
    LOW: 'text-muted',
    NORMAL: 'text-tone-blue',
    HIGH: 'text-tone-orange',
    CRITICAL: 'text-tone-red',
  };

  const priorityIcons = {
    LOW: '🔵',
    NORMAL: '🔔',
    HIGH: '⚠️',
    CRITICAL: '🚨',
  };

  return (
    <div
      onClick={handleClick}
      className={`px-4 py-3 hover:bg-surface cursor-pointer transition-colors ${
        !notification.isRead ? 'bg-tint-blue' : ''
      }`}
    >
      <div className="flex items-start space-x-3">
        {/* Priority Indicator */}
        <div className="flex-shrink-0 mt-1">
          <span className={`text-lg ${priorityStyles[notification.priority]}`}>
            {priorityIcons[notification.priority]}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className={`text-sm font-medium text-foreground ${!notification.isRead ? 'font-semibold' : ''}`}>
              {notification.title}
            </p>
            {!notification.isRead && (
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full"></span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted line-clamp-2">
            {notification.message}
          </p>
          <p className="mt-1 text-xs text-muted">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
}
