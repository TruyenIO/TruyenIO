'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api-client';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';

export default function AdminPayoutsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const qc = useQueryClient();
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [qrData, setQrData] = useState<Record<string, unknown> | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payouts', page, statusFilter],
    queryFn: () => api.get(`/api/v1/admin/payout-requests?page=${page}&per_page=20${statusFilter ? `&status=${statusFilter}` : ''}`),
  });

  const qrMutation = useMutation({
    mutationFn: (id: string) => api.post(`/api/v1/admin/payout-requests/${id}/vietqr`),
    onSuccess: (data) => setQrData(data as Record<string, unknown>),
    onError: (err: unknown) => toast(err instanceof ApiError ? err.message : 'Lỗi', 'error'),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/api/v1/admin/payout-requests/${id}/approve`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-payouts'] }); toast('Đã duyệt', 'success'); },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/api/v1/admin/payout-requests/${id}/complete`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-payouts'] }); toast('Đã hoàn tất', 'success'); setQrData(null); setSelectedRequest(null); },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/api/v1/admin/payout-requests/${id}/reject`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-payouts'] }); toast('Đã từ chối', 'success'); },
  });

  const payouts = ((data as { data?: Record<string, unknown>[] })?.data) || [];
  const total = (data as { total?: number })?.total || 0;

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Yêu cầu rút tiền</h1>

      <div className="flex gap-2 mb-4">
        {['', 'pending', 'approved', 'completed', 'rejected'].map(s => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 text-xs rounded-radius border transition-colors bg-none cursor-pointer ${
              statusFilter === s ? 'border-accent text-accent bg-accent-light' : 'border-border text-text-secondary hover:border-accent'
            }`}
          >
            {s ? { pending: 'Chờ xử lý', approved: 'Đã duyệt', completed: 'Hoàn tất', rejected: 'Từ chối' }[s] : 'Tất cả'}
          </button>
        ))}
      </div>

      {payouts.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg border-b border-border">
                  <th className="text-left px-4 py-3 text-xs uppercase text-text-tertiary">Author</th>
                  <th className="text-left px-4 py-3 text-xs uppercase text-text-tertiary">Số tiền</th>
                  <th className="text-left px-4 py-3 text-xs uppercase text-text-tertiary">Trạng thái</th>
                  <th className="text-left px-4 py-3 text-xs uppercase text-text-tertiary">Ngày</th>
                  <th className="text-right px-4 py-3 text-xs uppercase text-text-tertiary">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((r: Record<string, unknown>) => {
                  const author = r.author as Record<string, unknown> | undefined;
                  return (
                    <tr key={String(r.id || '')} className="border-b border-border hover:bg-accent-light">
                      <td className="px-4 py-3">{String(author?.display_name || author?.email || '')}</td>
                      <td className="px-4 py-3 font-medium">{Intl.NumberFormat('vi-VN').format(Number(r.amount || 0))}đ</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          r.status === 'completed' ? 'bg-green-100 text-green-800' :
                          r.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                          r.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>{String(r.status || '')}</span>
                      </td>
                      <td className="px-4 py-3 text-text-tertiary">{String(r.created_at || '').slice(0, 10)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex gap-1 justify-end">
                          {r.status === 'pending' && (
                            <>
                              <Button size="sm" onClick={() => approveMutation.mutate(String(r.id))} loading={approveMutation.isPending}>Duyệt</Button>
                              <Button size="sm" variant="ghost" onClick={() => rejectMutation.mutate(String(r.id))} loading={rejectMutation.isPending}>Từ chối</Button>
                            </>
                          )}
                          {r.status === 'approved' && (
                            <>
                              <Button size="sm" onClick={() => { setSelectedRequest(String(r.id)); qrMutation.mutate(String(r.id)); }} loading={qrMutation.isPending && selectedRequest === String(r.id)}>VietQR</Button>
                              <Button size="sm" variant="outline" onClick={() => completeMutation.mutate(String(r.id))} loading={completeMutation.isPending}>Đã chuyển</Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border">
            <Pagination page={page} perPage={20} total={total} onPageChange={setPage} />
          </div>
        </div>
      ) : (
        <EmptyState title="Không có yêu cầu nào" />
      )}

      {qrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setQrData(null)}>
          <div className="bg-bg-card rounded-radius-lg p-6 w-[400px] max-w-[90vw]" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-semibold mb-4">Quét QR để chuyển tiền</h3>
            <img src={String(qrData.qr_url || '')} alt="VietQR" className="w-full rounded-radius mb-4" />
            <div className="text-sm space-y-1">
              <p><span className="text-text-tertiary">Ngân hàng:</span> {String(qrData.bank_name || '')}</p>
              <p><span className="text-text-tertiary">Số TK:</span> {String(qrData.account_number || '')}</p>
              <p><span className="text-text-tertiary">Chủ TK:</span> {String(qrData.account_holder || '')}</p>
              <p><span className="text-text-tertiary">Số tiền:</span> <span className="font-semibold">{Intl.NumberFormat('vi-VN').format(Number(qrData.amount || 0))}đ</span></p>
              <p><span className="text-text-tertiary">Nội dung:</span> {String(qrData.note || '')}</p>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setQrData(null)}>Đóng</Button>
              <Button onClick={() => { completeMutation.mutate(selectedRequest!); }} loading={completeMutation.isPending}>Đã chuyển tiền</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
