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
import { useTheme } from '../contexts/ThemeContext';
import type { AppNotification } from '../types';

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

// Type config using theme colors (hex) instead of hardcoded Tailwind classes
function getTypeConfig(config: any): Record<string, { icon: React.ElementType; color: string; route: string }> {
  return {
    payment_overdue: { icon: ExclamationTriangleIcon, color: config.danger, route: '/payments' },
    payment_upcoming: { icon: ClockIcon, color: config.warning, route: '/payments' },
    lead_stale: { icon: UserGroupIcon, color: '#8b5cf6', route: '/contactos' },
    stage_delayed: { icon: WrenchScrewdriverIcon, color: config.warning, route: '/construction' },
    contract_change: { icon: CheckCircleIcon, color: config.primary, route: '/contracts' },
  };
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const navigate = useNavigate();
  const { config } = useTheme();
  const { notifications, loading, fetchNotifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();
  const typeConfig = getTypeConfig(config);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  const handleClick = async (notification: AppNotification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
    const tc = typeConfig[notification.type];
    const route = tc?.route || '/dashboard';
    onClose();
    navigate(route);
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  const defaultTypeConfig = { icon: ExclamationTriangleIcon, color: 'var(--color-text-secondary)', route: '/dashboard' };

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
      <div>
        {/* Invisible backdrop to close on click outside */}
        <div className="fixed inset-0 z-40" onClick={onClose} />

        <div
          className="absolute right-0 top-12 z-50 w-96 max-w-[calc(100vw-2rem)] rounded-xl shadow-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--color-card)',
            border: '1px solid var(--color-border)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid var(--color-border)' }}
          >
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
              Notificaciones
              {unreadCount > 0 && (
                <span
                  className="ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: `${config.danger}20`, color: config.danger }}
                >
                  {unreadCount}
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs font-medium transition-colors hover:underline"
                  style={{ color: config.primary }}
                >
                  Marcar todas leidas
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 rounded-md transition-colors"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: config.primary }}></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircleIcon className="mx-auto h-8 w-8 mb-2" style={{ color: 'var(--color-text-secondary)' }} />
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Sin notificaciones</p>
              </div>
            ) : (
              <ul>
                {notifications.map((n) => {
                  const tc = typeConfig[n.type] || defaultTypeConfig;
                  const Icon = tc.icon;

                  return (
                    <li
                      key={n.id}
                      onClick={() => handleClick(n)}
                      className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-all duration-200"
                      style={{
                        backgroundColor: !n.is_read ? `${config.primary}08` : 'transparent',
                        borderBottom: '1px solid var(--color-border)',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${config.primary}12`; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = !n.is_read ? `${config.primary}08` : 'transparent'; }}
                    >
                      <div
                        className="flex-shrink-0 rounded-lg p-1.5 mt-0.5"
                        style={{ backgroundColor: `${tc.color}18` }}
                      >
                        <Icon className="h-4 w-4" style={{ color: tc.color }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm truncate ${!n.is_read ? 'font-semibold' : 'font-normal'}`}
                          style={{ color: 'var(--color-text)' }}
                        >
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
                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: config.primary }}></div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Transition>
  );
}
