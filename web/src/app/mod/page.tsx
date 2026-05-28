'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';

export default function ModDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['mod-dashboard'],
    queryFn: () => api.get('/api/v1/admin/dashboard'),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-radius" />)}
        </div>
      </div>
    );
  }

  const d = (data as Record<string, unknown>) || {};

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Tổng quan</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-accent">{String(d.pending_stories || 0)}</div>
          <div className="text-xs text-text-tertiary mt-1">Truyện chờ duyệt</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{String(d.pending_reports || 0)}</div>
          <div className="text-xs text-text-tertiary mt-1">Báo cáo chưa xử lý</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{String(d.total_stories || 0)}</div>
          <div className="text-xs text-text-tertiary mt-1">Tổng truyện</div>
        </div>
      </div>
    </div>
  );
}
