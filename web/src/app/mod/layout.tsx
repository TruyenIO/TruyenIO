'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/mod', label: 'Tổng quan', icon: '📊' },
  { href: '/mod/reports', label: 'Báo cáo', icon: '🚩' },
  { href: '/mod/stories', label: 'Truyện chờ duyệt', icon: '📖' },
];

export default function ModLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="w-56 shrink-0 border-r border-border bg-bg-card p-4 hidden md:block">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-4">Mod</h2>
        <nav className="flex flex-col gap-1" aria-label="Mod navigation">
          {navItems.map(item => {
            const isActive = pathname === item.href || (item.href !== '/mod' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-radius text-sm transition-colors no-underline ${
                  isActive ? 'bg-accent-light text-accent font-medium' : 'text-text-secondary hover:text-text hover:bg-accent-light/50'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
