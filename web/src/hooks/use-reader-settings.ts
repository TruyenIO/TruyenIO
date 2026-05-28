'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ReaderSettingsData {
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  theme: string;
}

const STORAGE_KEY = 'reader-settings';
const SETTINGS_CHANGED_EVENT = 'reader-settings-changed';

const DEFAULTS: ReaderSettingsData = { fontSize: 16, fontFamily: 'Inter', lineHeight: 1.8, theme: 'light' };

const THEME_STYLES: Record<string, { bg: string; text: string }> = {
  light: { bg: '#ffffff', text: '#1a1a2e' },
  dark: { bg: '#1a1a2e', text: '#e0e0e0' },
  cream: { bg: '#fffbeb', text: '#451a03' },
  green: { bg: '#ecfdf5', text: '#052e16' },
  gray: { bg: '#f1f5f9', text: '#0f172a' },
};

function getInitialSettings(): ReaderSettingsData {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULTS, ...JSON.parse(stored) };
  } catch {}
  return DEFAULTS;
}

export function useReaderSettings() {
  const [settings, setSettings] = useState<ReaderSettingsData>(getInitialSettings);

  useEffect(() => {
    const handler = () => {
      setSettings(getInitialSettings());
    };
    window.addEventListener(SETTINGS_CHANGED_EVENT, handler);
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) handler();
    });
    return () => {
      window.removeEventListener(SETTINGS_CHANGED_EVENT, handler);
    };
  }, []);

  const update = useCallback(<K extends keyof ReaderSettingsData>(key: K, value: ReaderSettingsData[K]) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(SETTINGS_CHANGED_EVENT));
      return next;
    });
  }, []);

  const contentStyle = {
    fontSize: `${settings.fontSize}px`,
    fontFamily: settings.fontFamily,
    lineHeight: settings.lineHeight,
    backgroundColor: THEME_STYLES[settings.theme]?.bg || THEME_STYLES.light.bg,
    color: THEME_STYLES[settings.theme]?.text || THEME_STYLES.light.text,
  };

  return { settings, update, contentStyle };
}
