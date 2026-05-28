'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

export default function ModReportsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['mod-reports', page],
    queryFn: () => api.get(`/api/v1/admin/reports?page=${page}`),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const reports = ((data as { data?: Record<string, unknown>[] })?.data) || [];
  const total = (data as { total?: number })?.total || 0;
  const perPage = 20;

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Báo cáo</h1>
      {reports.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Người báo cáo</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Lý do</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Trạng thái</th>
                <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r: Record<string, unknown>) => (
                <tr key={String(r.id || '')} className="border-b border-border hover:bg-accent-light">
                  <td className="px-4 py-3 text-sm">{String(r.reporter_id || '').slice(0, 8)}...</td>
                  <td className="px-4 py-3 text-sm">{String(r.reason || '')}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded bg-yellow-100 text-yellow-800">{String(r.status || 'pending')}</span></td>
                  <td className="px-4 py-3 text-sm text-text-tertiary text-right">{String(r.created_at || '').slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-border">
            <Pagination page={page} perPage={perPage} total={total} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState title="Không có báo cáo nào" description="Các báo cáo từ người dùng sẽ hiển thị ở đây" />
      )}
    </div>
  );
}
