'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';

type ReportStatus = 'pending' | 'resolved' | 'dismissed';

interface Report {
  id: number;
  reporter: string;
  target: string;
  reason: string;
  status: ReportStatus;
  created: string;
}

const initialReports: Report[] = [
  { id: 1, reporter: 'nguyenvan_a', target: 'lehoangc', reason: 'Spam bình luận', status: 'pending', created: '2025-06-17' },
  { id: 2, reporter: 'tranthib', target: 'user_x', reason: 'Nội dung không phù hợp', status: 'pending', created: '2025-06-16' },
  { id: 3, reporter: 'mod1', target: 'spammer_99', reason: 'Đăng truyện giả mạo', status: 'resolved', created: '2025-06-15' },
  { id: 4, reporter: 'user4', target: 'troll_abc', reason: 'Quấy rối', status: 'dismissed', created: '2025-06-14' },
  { id: 5, reporter: 'admin', target: 'bot_001', reason: 'Tài khoản tự động', status: 'pending', created: '2025-06-18' },
];

const filters = ['Tất cả', 'Chờ xử lý', 'Đã xử lý', 'Bỏ qua'] as const;
const statusLabels: Record<ReportStatus, string> = { pending: 'Chờ xử lý', resolved: 'Đã xử lý', dismissed: 'Bỏ qua' };

export default function AdminReportsPage() {
  const [filter, setFilter] = useState<string>('Tất cả');
  const [reports, setReports] = useState(initialReports);
  const { toast } = useToast();

  const filtered = filter === 'Tất cả' ? reports : reports.filter(r =>
    filter === 'Chờ xử lý' ? r.status === 'pending' :
    filter === 'Đã xử lý' ? r.status === 'resolved' :
    r.status === 'dismissed'
  );

  const updateStatus = (id: number, status: ReportStatus) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    toast(status === 'resolved' ? 'Đã giải quyết báo cáo' : 'Đã bỏ qua báo cáo', 'success');
  };

  return (
    <div className="px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Reports</h1>

      <div className="flex gap-1 bg-bg-card border border-border rounded-radius p-1 mb-5 w-fit">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-radius transition-colors border-none cursor-pointer ${
              filter === f ? 'bg-accent text-white' : 'bg-none text-text-secondary hover:text-accent'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-bg">
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Người báo cáo</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Người bị báo cáo</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Lý do</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Trạng thái</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Ngày</th>
              <th className="text-right px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-t border-border hover:bg-accent-light">
                <td className="px-4 py-3 font-medium">{r.reporter}</td>
                <td className="px-4 py-3">{r.target}</td>
                <td className="px-4 py-3 text-text-secondary">{r.reason}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-radius text-[11px] font-medium ${
                    r.status === 'pending' ? 'bg-accent-light text-accent' :
                    r.status === 'resolved' ? 'bg-[#16a34a]/10 text-[#16a34a]' :
                    'bg-text-tertiary/10 text-text-tertiary'
                  }`}>
                    {statusLabels[r.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-tertiary">{r.created}</td>
                <td className="px-4 py-3 text-right">
                  {r.status === 'pending' && (
                    <div className="flex gap-2 justify-end">
                      <Button variant="success" size="sm" onClick={() => updateStatus(r.id, 'resolved')}>
                        Giải quyết
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => updateStatus(r.id, 'dismissed')}>
                        Bỏ qua
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-text-tertiary">Không có báo cáo nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
