'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';

const allStories = [
  { id: 1, title: 'Kiếm Lai', author: 'Phong Hỏa Hí Chư Hầu', status: 'pending', created: '2025-06-10' },
  { id: 2, title: 'Đấu Phá Thương Khung', author: 'Thiên Tàm Thổ Đậu', status: 'approved', created: '2025-05-20' },
  { id: 3, title: 'Nguyên Tôn', author: 'Thiên Tàm Thổ Đậu', status: 'rejected', created: '2025-06-01' },
  { id: 4, title: 'Vạn Tộc Chi Kiếp', author: 'Lão Ổn Đầu', status: 'pending', created: '2025-06-15' },
  { id: 5, title: 'Đại Chúa Tể', author: 'Thiên Tàm Thổ Đậu', status: 'approved', created: '2025-04-10' },
  { id: 6, title: 'Thần Mộ', author: 'Thần Đông', status: 'pending', created: '2025-06-18' },
];

const filters = ['Chờ duyệt', 'Đã duyệt', 'Từ chối'] as const;

const statusMap: Record<string, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
};

export default function AdminStoriesPage() {
  const [filter, setFilter] = useState<string>('Chờ duyệt');
  const [stories, setStories] = useState(allStories);
  const { toast } = useToast();

  const statusKey = filter === 'Chờ duyệt' ? 'pending' : filter === 'Đã duyệt' ? 'approved' : 'rejected';
  const filtered = stories.filter(s => s.status === statusKey);

  const updateStatus = (id: number, newStatus: string) => {
    setStories(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
    const s = stories.find(x => x.id === id);
    const label = statusMap[newStatus] || newStatus;
    toast(`"${s?.title}" đã chuyển sang "${label}"`, 'success');
  };

  return (
    <div className="px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Duyệt truyện</h1>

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
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Tiêu đề</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Tác giả</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Trạng thái</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Ngày tạo</th>
              <th className="text-right px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-t border-border hover:bg-accent-light">
                <td className="px-4 py-3 font-medium">{s.title}</td>
                <td className="px-4 py-3 text-text-secondary">{s.author}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-radius text-[11px] font-medium ${
                    s.status === 'approved' ? 'bg-[#16a34a]/10 text-[#16a34a]' :
                    s.status === 'rejected' ? 'bg-[#dc2626]/10 text-[#dc2626]' :
                    'bg-accent-light text-accent'
                  }`}>
                    {statusMap[s.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-tertiary">{s.created}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-2 justify-end">
                    {s.status === 'pending' && (
                      <>
                        <Button variant="success" size="sm" onClick={() => updateStatus(s.id, 'approved')}>
                          Duyệt
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => updateStatus(s.id, 'rejected')}>
                          Từ chối
                        </Button>
                      </>
                    )}
                    {s.status === 'approved' && (
                      <Button variant="danger" size="sm" onClick={() => updateStatus(s.id, 'pending')}>
                        Thu hồi
                      </Button>
                    )}
                    {s.status === 'rejected' && (
                      <Button variant="success" size="sm" onClick={() => updateStatus(s.id, 'pending')}>
                        Mở lại
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-tertiary">Không có truyện nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
