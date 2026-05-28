'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useReadingHistory } from '@/hooks/use-users';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

type HistoryItem = Record<string, unknown>;

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useReadingHistory(page);

  const items = ((data as HistoryItem)?.data || []) as HistoryItem[];
  const total = Number((data as HistoryItem)?.total || 0);
  const hasMore = Boolean((data as HistoryItem)?.has_more);

  if (isLoading) {
    return (
      <div className="max-w-[800px] mx-auto px-6 py-8 space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-20 rounded-radius-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Lịch sử đọc</h1>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item: HistoryItem, idx: number) => {
            const story = (item.stories || {}) as Record<string, unknown>;
            const chapter = (item.chapters || {}) as Record<string, unknown>;
            const progress = Number(item.progress || 0);
            const lastReadAt = String(item.last_read_at || '');

            return (
              <div key={String(item.chapter_id || idx)} className="bg-bg-card border border-border rounded-radius-lg p-4 flex items-center gap-4">
                <div className="size-14 flex items-center justify-center bg-accent-light rounded-radius text-xl">
                  📖
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">
                    {String(story.title || '')}
                  </h3>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    Chương {String(chapter.chapter_number || '')}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-1.5 bg-bg rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${Math.min(progress * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-text-tertiary whitespace-nowrap">
                      {Math.round(progress * 100)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-text-tertiary mt-1">
                    {lastReadAt ? timeAgo(lastReadAt) : ''}
                  </p>
                </div>
                <Link href={`/stories/${String(story.slug || '')}/chapters/${String(chapter.chapter_number || '')}`}>
                  <Button variant="outline" size="sm">
                    Đọc tiếp
                  </Button>
                </Link>
              </div>
            );
          })}

          <div className="flex justify-between items-center pt-4">
            <span className="text-xs text-text-tertiary">{total} truyện</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ‹
              </Button>
              <Button variant="outline" size="sm" disabled={!hasMore} onClick={() => setPage(page + 1)}>
                ›
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-tertiary">Chưa đọc truyện nào</p>
      )}
    </div>
  );
}
