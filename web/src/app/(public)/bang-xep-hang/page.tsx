'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type RankedStory = Record<string, unknown>;

const TABS = [
  { key: 'top-rated', label: 'Yêu thích' },
  { key: 'most-followed', label: 'Bán chạy' },
  { key: 'most-viewed', label: 'Đọc nhiều' },
];

export default function RankingPage() {
  const [activeTab, setActiveTab] = useState('top-rated');
  const { data: items, isLoading } = useQuery({
    queryKey: ['ranking', activeTab],
    queryFn: () => api.get<RankedStory[]>(`/api/v1/ranking/${activeTab}`),
  });

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <h1 className="text-lg font-semibold mb-5">Bảng xếp hạng <span className="text-accent">truyện</span></h1>
      <div className="flex gap-4 mb-6 border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-2.5 text-xs font-medium border-b-2 transition-colors bg-none cursor-pointer ${
              activeTab === tab.key
                ? 'text-accent border-accent'
                : 'text-text-secondary border-transparent hover:text-accent hover:border-accent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col max-w-[600px]">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 py-3 border-b border-border">
                <div className="w-6 h-4 bg-accent-light rounded" />
                <div className="size-10 rounded-full bg-accent-light" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 bg-accent-light rounded" />
                  <div className="h-2 w-1/4 bg-accent-light rounded" />
                </div>
                <div className="h-3 w-12 bg-accent-light rounded" />
              </div>
            ))}
          </div>
        ) : (
          (items || []).map((item: RankedStory, idx: number) => {
            const rank = idx + 1;
            const slug = String(item.slug || '');
            return (
              <Link key={String(item.id || idx)} href={`/truyen/${slug}`} className="no-underline">
                <div className="flex items-center gap-4 py-3 border-b border-border hover:bg-accent-light transition-colors">
                  <div className={`w-6 text-sm font-semibold text-center ${rank <= 3 ? 'text-accent' : 'text-text-tertiary'}`}>
                    {rank}
                  </div>
                  <div className="size-10 rounded-full bg-accent-light flex-shrink-0 flex items-center justify-center text-accent text-sm">
                    📖
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{String(item.title || '')}</div>
                    <div className="text-[11px] text-text-tertiary">{String(item.author_name || '')}</div>
                  </div>
                  <div className="text-xs font-semibold text-accent">★ {Number(item.avg_rating || 0).toFixed(1)}</div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
