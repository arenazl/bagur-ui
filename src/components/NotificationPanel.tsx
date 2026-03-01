import { useEffect, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { Transition } from '@headlessui/react';
import {
  ExclamationTriangleIcon,
  ClockIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useNotifications } from '../contexts/NotificationContext';
import type { AppNotification } from '../types';

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string; route: string }> = {
  payment_overdue: { icon: ExclamationTriangleIcon, color: 'text-red-500', bg: 'bg-red-50', route: '/payments' },
  payment_upcoming: { icon: ClockIcon, color: 'text-amber-500', bg: 'bg-amber-50', route: '/payments' },
  lead_stale: { icon: UserGroupIcon, color: 'text-purple-500', bg: 'bg-purple-50', route: '/contactos' },
  stage_delayed: { icon: WrenchScrewdriverIcon, color: 'text-orange-500', bg: 'bg-orange-50', route: '/construction' },
  contract_change: { icon: CheckCircleIcon, color: 'text-blue-500', bg: 'bg-blue-50', route: '/contracts' },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `hace ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `hace ${days}d`;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const navigate = useNavigate();
  const { notifications, loading, fetchNotifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  const handleClick = async (notification: AppNotification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
    const config = typeConfig[notification.type];
    const route = config?.route || '/dashboard';
    onClose();
    navigate(route);
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  return (
    <Transition
      show={isOpen}
      as={Fragment}
      enter="transition ease-out duration-200"
      enterFrom="opacity-0 scale-95 -translate-y-2"
      enterTo="opacity-100 scale-100 translate-y-0"
      leave="transition ease-in duration-150"
      leaveFrom="opacity-100 scale-100 translate-y-0"
      leaveTo="opacity-0 scale-95 -translate-y-2"
    >
      <div
        className="absolute right-0 top-12 z-50 w-96 max-w-[calc(100vw-2rem)] rounded-xl shadow-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
            Notificaciones
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                {unreadCount}
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-medium transition-colors hover:underline"
                style={{ color: 'var(--color-primary)' }}
              >
                Marcar todas leidas
              </button>
            )}
            <button onClick={onClose} className="p-1 rounded-md transition-colors hover:bg-black/10">
              <XMarkIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-8 text-center">
              <CheckCircleIcon className="mx-auto h-8 w-8 mb-2" style={{ color: 'var(--color-text-secondary)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Sin notificaciones</p>
            </div>
          ) : (
            <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {notifications.map((n) => {
                const config = typeConfig[n.type] || { icon: ExclamationTriangleIcon, color: 'text-gray-500', bg: 'bg-gray-50', route: '/dashboard' };
                const Icon = config.icon;

                return (
                  <li
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-black/5 ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className={`flex-shrink-0 rounded-lg p-1.5 mt-0.5 ${config.bg}`}>
                      <Icon className={`h-4 w-4 ${config.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm truncate ${!n.is_read ? 'font-semibold' : 'font-normal'}`} style={{ color: 'var(--color-text)' }}>
                        {n.title}
                      </p>
                      {n.message && (
                        <p className="text-xs truncate mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                          {n.message}
                        </p>
                      )}
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                        {n.created_at ? timeAgo(n.created_at) : ''}
                      </p>
                    </div>
                    {!n.is_read && (
                      <div className="flex-shrink-0 mt-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Transition>
  );
}
