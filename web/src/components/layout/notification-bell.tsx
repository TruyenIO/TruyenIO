'use client';

import { useState, useRef, useEffect } from 'react';
import { useNotifications, useUnreadCount, useMarkRead, useMarkAllRead } from '@/hooks/use-notifications';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return `${Math.floor(days / 30)} tháng trước`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: unread } = useUnreadCount();
  const { data: notificationsData } = useNotifications(1);
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const count = unread?.count ?? 0;
  const notifications = notificationsData?.data ?? [];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative bg-none border-none text-text-secondary cursor-pointer p-1 leading-none"
        aria-label="Thông báo"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 size-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[360px] bg-bg-card border border-border rounded-radius-lg shadow-lg z-50 max-h-[480px] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold">Thông báo</span>
            {count > 0 && (
              <button
                onClick={() => markAllRead.mutate()}
                className="text-xs text-accent bg-none border-none cursor-pointer hover:underline"
              >
                Đánh dấu tất cả
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-text-tertiary">
                Không có thông báo nào
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b border-border last:border-b-0 flex items-start gap-3 ${
                    !n.is_read ? 'bg-accent-light/20' : ''
                  }`}
                >
                  <div className={`size-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                    n.type === 'reward' ? 'bg-yellow-100 text-yellow-600' :
                    n.type === 'system' ? 'bg-blue-100 text-blue-600' :
                    'bg-accent-light text-accent'
                  }`}>
                    {n.type === 'reward' ? '🎁' : n.type === 'system' ? '⚙' : 'ℹ'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{n.title}</div>
                    {n.body && <div className="text-xs text-text-tertiary mt-0.5 line-clamp-2">{n.body}</div>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-text-tertiary">{timeAgo(n.created_at)}</span>
                      {!n.is_read && (
                        <button
                          onClick={() => markRead.mutate(n.id)}
                          className="text-[10px] text-accent bg-none border-none cursor-pointer hover:underline"
                        >
                          Đánh dấu đã đọc
                        </button>
                      )}
                    </div>
                  </div>
                  {!n.is_read && (
                    <span className="size-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
