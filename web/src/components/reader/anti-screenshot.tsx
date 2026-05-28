'use client';

import { useEffect, useRef, useCallback } from 'react';

interface AntiScreenshotProps {
  children: React.ReactNode;
  username?: string;
}

export function AntiScreenshot({ children, username }: AntiScreenshotProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const showOverlay = useCallback(() => {
    if (overlayRef.current) overlayRef.current.style.opacity = '1';
  }, []);

  const hideOverlay = useCallback(() => {
    if (overlayRef.current) overlayRef.current.style.opacity = '0';
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const prevent = (e: Event) => e.preventDefault();

    el.addEventListener('contextmenu', prevent);
    el.addEventListener('copy', prevent);
    el.addEventListener('cut', prevent);
    el.addEventListener('selectstart', prevent);

    document.addEventListener('visibilitychange', showOverlay);

    return () => {
      el.removeEventListener('contextmenu', prevent);
      el.removeEventListener('copy', prevent);
      el.removeEventListener('cut', prevent);
      el.removeEventListener('selectstart', prevent);
      document.removeEventListener('visibilitychange', showOverlay);
    };
  }, [showOverlay]);

  return (
    <div className="relative">
      <div
        ref={overlayRef}
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center text-[10px] text-text-tertiary/20 select-none transition-opacity duration-500"
        style={{ opacity: 0 }}
        aria-hidden="true"
      >
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute whitespace-nowrap"
              style={{
                transform: `rotate(-${30 + i * 7}deg)`,
                top: `${(i % 5) * 25}%`,
                left: `${Math.floor(i / 5) * 33}%`,
                fontSize: '11px',
                opacity: 0.3,
              }}
            >
              {username || 'Truyện IO'} · {new Date().toISOString().slice(0, 10)}
            </div>
          ))}
        </div>
      </div>
      <div
        ref={contentRef}
        onMouseLeave={showOverlay}
        onMouseEnter={hideOverlay}
        className="select-none print:hidden"
      >
        {children}
      </div>
    </div>
  );
}
