'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const sidebar = [
  { href: '/admin', label: 'Tổng quan', icon: '⊟' },
  { href: '/admin/users', label: 'Người dùng', icon: '⊚' },
  { href: '/admin/stories', label: 'Duyệt truyện', icon: '⊛' },
  { href: '/admin/reports', label: 'Reports', icon: '⊜' },
  { href: '/admin/events', label: 'Sự kiện', icon: '📅' },
  { href: '/admin/promotions', label: 'Quảng bá', icon: '📢' },
  { href: '/admin/audit-log', label: 'Nhật ký', icon: '⊡' },
  { href: '/admin/broadcast', label: 'Thông báo', icon: '⊞' },
  { href: '/admin/payouts', label: 'Payouts', icon: '₿' },
  { href: '/admin/settings', label: 'Cấu hình', icon: '⚙' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="w-56 shrink-0 bg-bg-card border-r border-border flex flex-col">
        <div className="h-14 flex items-center px-6 border-b border-border">
          <Link href="/admin" className="text-sm font-bold tracking-tight no-underline text-text">
            Admin <span className="text-accent">·</span>{' '}
            <span className="text-accent">Truyện IO</span>
          </Link>
        </div>
        <nav className="flex flex-col py-3">
          {sidebar.map(item => {
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-6 py-2.5 text-sm font-medium no-underline transition-colors ${
                  active ? 'text-accent bg-accent-light border-r-2 border-accent' : 'text-text-secondary hover:text-accent hover:bg-accent-light'
                }`}
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 bg-bg">{children}</main>
    </div>
  );
}
