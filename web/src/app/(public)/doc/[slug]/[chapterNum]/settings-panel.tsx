'use client';

import { useState } from 'react';
import { ReaderSettings } from '@/components/reader/reader-settings';
import { AudioPlayer } from '@/components/reader/audio-player';

type Tab = 'settings' | 'audio';

interface SettingsPanelProps {
  contentRef: React.RefObject<HTMLElement | null>;
}

export function SettingsPanel({ contentRef }: SettingsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('settings');

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center justify-center w-10 h-12 bg-bg-card border border-border border-r-0 rounded-l-radius-lg text-text-secondary hover:text-accent hover:bg-accent-light transition-colors shadow-sm"
        title="Cài đặt"
      >
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      <div
        className={`fixed top-0 right-0 h-full w-80 z-50 bg-bg-card border-l border-border shadow-xl transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-text">Cài đặt</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="size-8 flex items-center justify-center rounded-radius text-text-secondary hover:text-text hover:bg-accent-light transition-colors"
            >
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex border-b border-border">
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-2.5 text-xs font-medium text-center transition-colors ${
                activeTab === 'settings'
                  ? 'text-accent border-b-2 border-accent'
                  : 'text-text-secondary hover:text-text'
              }`}
            >
              Hiển thị
            </button>
            <button
              onClick={() => setActiveTab('audio')}
              className={`flex-1 py-2.5 text-xs font-medium text-center transition-colors ${
                activeTab === 'audio'
                  ? 'text-accent border-b-2 border-accent'
                  : 'text-text-secondary hover:text-text'
              }`}
            >
              Đọc to
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'settings' ? (
              <ReaderSettings />
            ) : (
              <AudioPlayer contentRef={contentRef} />
            )}
          </div>
        </div>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
