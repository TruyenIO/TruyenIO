'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

export default function ModStoriesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['mod-stories', page],
    queryFn: () => api.get(`/api/v1/admin/stories/moderation?page=${page}&status=pending`),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const stories = ((data as { data?: Record<string, unknown>[] })?.data) || [];
  const total = (data as { total?: number })?.total || 0;
  const perPage = 20;

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Truyện chờ duyệt</h1>
      {stories.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Tên truyện</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Tác giả</th>
                <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {stories.map((s: Record<string, unknown>) => (
                <tr key={String(s.id || '')} className="border-b border-border hover:bg-accent-light">
                  <td className="px-4 py-3 text-sm font-medium">{String(s.title || '')}</td>
                  <td className="px-4 py-3 text-sm text-text-secondary">{String(s.author_name || s.author_id || '')}</td>
                  <td className="px-4 py-3 text-sm text-text-tertiary text-right">{String(s.created_at || '').slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-border">
            <Pagination page={page} perPage={perPage} total={total} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState title="Không có truyện chờ duyệt" description="Tất cả truyện đã được xử lý" />
      )}
    </div>
  );
}
