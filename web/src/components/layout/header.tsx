'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { NotificationBell } from './notification-bell';

const navItems = [
  { href: '/', label: 'Khám phá' },
  { href: '/bang-xep-hang', label: 'BXH' },
  { href: '/cua-hang', label: 'Cửa hàng' },
  { href: '/dashboard', label: 'Cá nhân' },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('accessToken'));
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleSearch = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/tim-kiem?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setIsLoggedIn(false);
    setDropdownOpen(false);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-bg-header border-b border-border">
      <div className="max-w-[1200px] mx-auto flex items-center h-14 px-6 gap-8">
        <Link href="/" className="text-xl font-bold text-accent tracking-tight no-underline">
          Truyện IO
        </Link>

        <nav className="flex gap-6 max-sm:hidden" aria-label="Điều hướng chính">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors no-underline ${
                pathname === item.href ? 'text-accent' : 'text-text-secondary hover:text-accent'
              }`}
              aria-current={pathname === item.href ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center bg-bg border border-border rounded-radius px-3 h-9 w-[160px] lg:w-[220px]">
            <input
              type="text"
              placeholder="Tìm truyện..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch(e)}
              className="border-none bg-none outline-none text-text text-xs w-full font-sans"
              aria-label="Tìm kiếm truyện"
            />
          </form>
          <button
            className="sm:hidden bg-none border-none text-text-secondary cursor-pointer p-1"
            onClick={() => router.push('/tim-kiem')}
            aria-label="Tìm kiếm"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
          <NotificationBell />
          <button onClick={toggleTheme} aria-label={theme === 'light' ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng'} className="bg-none border-none text-text-secondary cursor-pointer text-lg p-1 leading-none">
            {theme === 'light' ? '☀' : '☾'}
          </button>
          {isLoggedIn ? (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="size-8 rounded-full bg-accent-light flex items-center justify-center text-accent text-xs font-semibold cursor-pointer leading-none border-none"
                aria-label="Tài khoản"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-bg-card border border-border rounded-radius-lg shadow-lg z-50 py-1">
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-text hover:bg-accent-light transition-colors no-underline"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/author"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-text hover:bg-accent-light transition-colors no-underline"
                  >
                    Viết truyện
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-text hover:bg-accent-light transition-colors no-underline"
                  >
                    Cài đặt
                  </Link>
                  <hr className="border-border my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[#dc2626] hover:bg-[#dc2626]/10 transition-colors bg-none border-none cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="size-8 rounded-full bg-accent-light flex items-center justify-center text-accent text-xs font-semibold no-underline"
            >
              ĐN
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
