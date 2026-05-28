'use client';

import { useState, useEffect, useCallback } from 'react';

interface ReaderSettingsData {
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  theme: string;
}

const STORAGE_KEY = 'reader-settings';

const FONT_FAMILIES = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Noto Sans', label: 'Noto Sans' },
  { value: 'Merriweather', label: 'Merriweather' },
  { value: 'monospace', label: 'Monospace' },
];

const THEMES = [
  { id: 'light', label: 'Sáng', bg: 'bg-white', text: 'text-gray-900', swatch: 'bg-white border border-gray-300' },
  { id: 'dark', label: 'Tối', bg: 'bg-gray-900', text: 'text-gray-100', swatch: 'bg-gray-900 border border-gray-600' },
  { id: 'cream', label: 'Kem', bg: 'bg-amber-50', text: 'text-amber-950', swatch: 'bg-amber-50 border border-amber-200' },
  { id: 'green', label: 'Xanh', bg: 'bg-emerald-50', text: 'text-emerald-950', swatch: 'bg-emerald-50 border border-emerald-200' },
  { id: 'gray', label: 'Xám', bg: 'bg-zinc-100', text: 'text-zinc-900', swatch: 'bg-zinc-100 border border-zinc-300' },
];

const DEFAULTS: ReaderSettingsData = { fontSize: 16, fontFamily: 'Inter', lineHeight: 1.8, theme: 'light' };

function getInitialSettings(): ReaderSettingsData {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULTS, ...JSON.parse(stored) };
  } catch { /* ignore */ }
  return DEFAULTS;
}

export function ReaderSettings() {
  const [settings, setSettings] = useState<ReaderSettingsData>(getInitialSettings);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent('reader-settings-changed'));
  }, [settings]);

  const update = useCallback(<K extends keyof ReaderSettingsData>(key: K, value: ReaderSettingsData[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  return (
    <div className="border border-border rounded-radius-lg overflow-hidden bg-bg-card">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-text hover:bg-accent-light transition-colors"
      >
        <span>Cài đặt đọc</span>
        <svg
          className={`size-4 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="p-4 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Cỡ chữ: {settings.fontSize}px</label>
            <input
              type="range" min={14} max={28} value={settings.fontSize}
              onChange={e => update('fontSize', Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Phông chữ</label>
            <select
              value={settings.fontFamily}
              onChange={e => update('fontFamily', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none focus:border-accent"
            >
              {FONT_FAMILIES.map(f => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">
              Khoảng cách dòng: {settings.lineHeight.toFixed(1)}
            </label>
            <input
              type="range" min={15} max={25} value={Math.round(settings.lineHeight * 10)}
              onChange={e => update('lineHeight', Number(e.target.value) / 10)}
              className="w-full accent-accent"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Giao diện</label>
            <div className="grid grid-cols-5 gap-2">
              {THEMES.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => update('theme', theme.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-radius transition-all ${
                    settings.theme === theme.id ? 'ring-2 ring-accent' : 'hover:ring-1 hover:ring-border'
                  }`}
                  title={theme.label}
                >
                  <div className={`size-6 rounded-full ${theme.swatch}`} />
                  <span className="text-[10px] text-text-secondary">{theme.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
