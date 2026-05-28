'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

export default function AdminAuditLogPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['audit-log', page],
    queryFn: () => api.get(`/api/v1/admin/audit-log?page=${page}`),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  const logs = ((data as { data?: Record<string, unknown>[] })?.data) || [];
  const total = (data as { total?: number })?.total || 0;
  const perPage = 20;

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Nhật ký quản trị</h1>
      {logs.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Admin</th>
                  <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Hành động</th>
                  <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Đối tượng</th>
                  <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide text-text-tertiary">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: Record<string, unknown>) => (
                  <tr key={String(log.id || '')} className="border-b border-border hover:bg-accent-light">
                    <td className="px-4 py-3 text-sm font-mono text-xs">{String(log.admin_id || '').slice(0, 8)}...</td>
                    <td className="px-4 py-3 text-sm">{String(log.action || '')}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{String(log.entity_type || '')}</td>
                    <td className="px-4 py-3 text-sm text-text-tertiary text-right">{String(log.created_at || '').slice(0, 16)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border">
            <Pagination page={page} perPage={perPage} total={total} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState title="Chưa có nhật ký nào" />
      )}
    </div>
  );
}
