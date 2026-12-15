import React, { useState, useEffect, useRef } from 'react';
import { StudentNotificationItem, StudentProfile } from '../types';
import { getAvatarBgClass } from './AvatarEditorModal';
import { ThemeToggleButton } from '../context/ThemeContext';

interface HeaderProps {
  profile: StudentProfile;
  notifications: StudentNotificationItem[];
  unreadCount: number;
  onRefreshNotifications: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onOpenNotificationsCenter: () => void;
  onNavigateFromNotification: (item: StudentNotificationItem) => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  onOpenAvatarEditor: () => void;
  onToggleMobileMenu: () => void;
}

function formatNotifTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (isNaN(diffMs) || diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  notifications,
  unreadCount,
  onRefreshNotifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenNotificationsCenter,
  onNavigateFromNotification,
  onOpenSearch,
  onOpenProfile,
  onOpenAvatarEditor,
  onToggleMobileMenu,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  useEffect(() => {
    if (!showNotifications) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showNotifications]);

  const initials =
    profile.name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';

  const hasPhoto = Boolean(profile.avatarUrl) && !avatarFailed;

  return (
    <header
      id="main-top-header"
      className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-surface-container-low z-40 flex items-center justify-between px-gutter"
    >
      {/* Left Search Bar + Mobile Menu Toggle */}
      <div className="flex items-center gap-space-sm flex-1 max-w-md">
        <button
          id="mobile-menu-toggle"
          onClick={onToggleMobileMenu}
          className="p-1.5 text-on-surface-variant hover:text-on-surface lg:hidden rounded-lg hover:bg-surface-container-low transition-colors"
          title="Open Navigation"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <button
          id="header-search-box"
          type="button"
          onClick={onOpenSearch}
          className="relative w-full flex items-center bg-surface-container-low rounded-lg px-space-sm py-2 cursor-pointer hover:bg-surface-container transition-colors text-left"
        >
          <span className="material-symbols-outlined text-outline text-[20px] mr-space-xs">
            search
          </span>
          <span className="font-body-sm text-outline select-none truncate">
            Search companies, roles, skills, topics... [⌘K]
          </span>
        </button>
      </div>

      {/* Right User & Readiness Indicators */}
      <div className="flex items-center gap-space-md sm:gap-gutter">
        <div
          id="header-readiness-pill"
          className="hidden sm:flex items-center gap-1.5 text-xs text-on-surface-variant tabular-nums"
        >
          <span>Readiness:</span>
          <strong className="text-secondary font-bold">{profile.readinessScore}%</strong>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-on-surface">
            CGPA {profile.cgpa.toFixed(2)}
          </span>
        </div>

        {/* Light / Dark Mode Switch */}
        <ThemeToggleButton compact />

        {/* Notifications Button */}
        <div className="relative" ref={notifContainerRef}>
          <button
            id="notifications-bell-btn"
            onClick={() => {
              const next = !showNotifications;
              setShowNotifications(next);
              if (next) onRefreshNotifications();
            }}
            className="relative p-space-xs text-on-surface-variant hover:text-on-surface transition-colors rounded-lg hover:bg-surface-container-low"
            title="Notifications"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-on-error bg-error rounded-full tabular-nums">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              id="notifications-dropdown-menu"
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-container-low p-space-md z-50 flex flex-col gap-space-sm animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-low">
                <span className="font-headline-sm text-on-surface">Placement Alerts</span>
                <span className="font-label-sm text-secondary font-semibold tabular-nums">
                  {unreadCount} Unread
                </span>
              </div>
              <div className="flex flex-col gap-space-xs max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-outline">
                    No notifications yet. Alerts published by Admin will appear here.
                  </p>
                ) : (
                  notifications.slice(0, 12).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!item.isRead) onMarkNotificationRead(item.id);
                        setShowNotifications(false);
                        onNavigateFromNotification(item);
                      }}
                      className={`p-space-sm rounded-lg transition-colors flex flex-col gap-0.5 cursor-pointer ${
                        item.isRead
                          ? 'bg-surface-container-low/40 hover:bg-surface-container-low'
                          : 'bg-secondary/10 border border-secondary/20 hover:bg-secondary/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label-md text-on-surface font-semibold flex items-center gap-1.5 min-w-0 truncate">
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-secondary shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </span>
                        <span className="font-label-sm text-outline shrink-0">
                          {formatNotifTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="font-body-sm text-on-surface-variant line-clamp-2">
                        {item.body}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <div className="flex items-center justify-between gap-2 pt-space-xs border-t border-surface-container-low">
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkAllNotificationsRead();
                    }}
                    className="text-xs text-secondary font-label-md hover:underline"
                  >
                    Mark all as read
                  </button>
                ) : (
                  <span className="text-[11px] text-outline">All caught up</span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onOpenNotificationsCenter();
                  }}
                  className="text-xs text-secondary font-bold hover:underline"
                >
                  Open Notifications Section →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Avatar Controls */}
        <div className="flex items-center gap-2">
          <button
            id="header-avatar-edit-trigger"
            type="button"
            onClick={onOpenAvatarEditor}
            title="Change or modify profile picture"
            className="relative group rounded-full focus-visible:ring-2 focus-visible:ring-secondary outline-none"
          >
            {hasPhoto ? (
              <img
                id="header-profile-avatar"
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-surface-container-high group-hover:ring-secondary transition-all"
                src={profile.avatarUrl}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <div
                id="header-profile-monogram"
                className={`w-9 h-9 rounded-full text-white flex items-center justify-center text-xs font-bold ring-2 ring-surface-container-high group-hover:ring-secondary transition-all ${getAvatarBgClass(
                  profile.avatarBg
                )}`}
              >
                {initials}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-surface-container-lowest border border-surface-container-high text-secondary flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-[11px]">photo_camera</span>
            </span>
          </button>

          <button
            id="header-profile-capsule"
            type="button"
            onClick={onOpenProfile}
            className="hidden md:flex flex-col text-left hover:opacity-85 transition-opacity"
          >
            <span className="font-label-lg text-on-surface font-bold leading-none whitespace-nowrap">
              {profile.name}
            </span>
            <span className="font-label-sm text-outline mt-0.5 leading-none whitespace-nowrap">
              {profile.degree} CSE · 2026-27
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
