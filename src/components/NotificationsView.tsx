import React, { useState, useMemo } from 'react';
import { StudentNotificationItem } from '../types';

interface NotificationsViewProps {
  notifications: StudentNotificationItem[];
  unreadCount: number;
  loading?: boolean;
  onRefresh: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenTarget: (item: StudentNotificationItem) => void;
}

type FilterKey = 'all' | 'unread' | 'drives' | 'interviews' | 'announcements';

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (isNaN(diffMs) || diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function getCategoryMeta(type: string): { label: string; icon: string; badgeCls: string } {
  const t = (type || '').toUpperCase();
  if (t.includes('INTERVIEW')) {
    return {
      label: 'Interview',
      icon: 'event',
      badgeCls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    };
  }
  if (t.includes('OPPORTUNITY') || t.includes('COMPANY') || t.includes('STATUS')) {
    return {
      label: t.includes('STATUS') ? 'Status Update' : 'Placement Drive',
      icon: 'work',
      badgeCls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
    };
  }
  return {
    label: 'Announcement',
    icon: 'campaign',
    badgeCls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  };
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  unreadCount,
  loading = false,
  onRefresh,
  onMarkRead,
  onMarkAllRead,
  onOpenTarget,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      const t = (n.type || '').toUpperCase();
      if (filter === 'unread') return !n.isRead;
      if (filter === 'interviews') return t.includes('INTERVIEW');
      if (filter === 'drives') {
        return t.includes('OPPORTUNITY') || t.includes('COMPANY') || t.includes('STATUS');
      }
      if (filter === 'announcements') {
        return !t.includes('INTERVIEW') && !t.includes('OPPORTUNITY') && !t.includes('COMPANY') && !t.includes('STATUS');
      }
      return true;
    });
  }, [notifications, filter]);

  const filterTabClass = (key: FilterKey) =>
    `px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
      filter === key
        ? 'bg-secondary text-on-secondary shadow-xs'
        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
    }`;

  return (
    <div id="notifications-section-view" className="space-y-space-md animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-surface-container-lowest p-space-md rounded-2xl border border-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="font-label-sm text-outline uppercase tracking-wider block mb-1">
            TPO Live Dispatch · Real-Time Campus Alerts
          </span>
          <h1 className="font-headline-xl text-on-surface font-extrabold flex items-center gap-2.5">
            <span>Notifications Center</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-error text-on-error text-xs font-bold tabular-nums">
                {unreadCount} Unread
              </span>
            )}
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            Receive instant updates whenever the TPO Admin publishes a new drive, schedules an interview, updates your stage, or broadcasts a notice.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-xl border border-surface-container-high bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface transition-colors flex items-center gap-1.5"
          >
            <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>
              refresh
            </span>
            <span>Refresh</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="px-4 py-2 rounded-xl bg-secondary text-on-secondary hover:bg-secondary-container text-xs font-bold transition-colors"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-container-lowest p-2 rounded-2xl border border-surface-container-low flex items-center gap-1.5 overflow-x-auto">
        <button type="button" onClick={() => setFilter('all')} className={filterTabClass('all')}>
          All ({notifications.length})
        </button>
        <button type="button" onClick={() => setFilter('unread')} className={filterTabClass('unread')}>
          Unread ({unreadCount})
        </button>
        <button type="button" onClick={() => setFilter('drives')} className={filterTabClass('drives')}>
          Drives &amp; Status
        </button>
        <button type="button" onClick={() => setFilter('interviews')} className={filterTabClass('interviews')}>
          Interviews
        </button>
        <button type="button" onClick={() => setFilter('announcements')} className={filterTabClass('announcements')}>
          Announcements
        </button>
      </div>

      {/* Notification Cards */}
      {filtered.length === 0 ? (
        <div className="bg-surface-container-lowest p-12 rounded-2xl border border-surface-container-low text-center space-y-2">
          <span className="material-symbols-outlined text-[42px] text-outline block">notifications_off</span>
          <p className="font-headline-sm text-on-surface font-bold">
            No notifications in this category
          </p>
          <p className="text-xs text-outline">
            New drives, interview schedules, and TPO announcements published by Admin will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = getCategoryMeta(item.type);
            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  item.isRead
                    ? 'bg-surface-container-lowest border-surface-container-low'
                    : 'bg-secondary/5 border-secondary/30 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[20px] text-secondary">
                      {meta.icon}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-secondary shrink-0" title="Unread" />
                      )}
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${meta.badgeCls}`}>
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-outline font-medium">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-on-surface font-bold leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-body-sm text-on-surface-variant leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(item.id)}
                      className="px-3 py-1.5 rounded-xl border border-surface-container-high text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenTarget(item)}
                    className="px-3.5 py-1.5 rounded-xl bg-secondary text-on-secondary hover:bg-secondary-container text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Open →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
