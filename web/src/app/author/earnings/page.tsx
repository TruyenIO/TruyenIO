'use client';

import { useState } from 'react';
import { useEarnings, useBankAccount, useUpdateBankAccount, useCreatePayoutRequest, usePayoutRequests } from '@/hooks/use-payout';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/ui/pagination';
import { ApiError } from '@/lib/api-client';

export default function AuthorEarningsPage() {
  const { data: earnings, isLoading: earningsLoading } = useEarnings();
  const { data: bankAccount, isLoading: bankLoading } = useBankAccount();
  const updateBank = useUpdateBankAccount();
  const createPayout = useCreatePayoutRequest();
  const { toast } = useToast();
  const [txPage, setTxPage] = useState(1);
  const { data: payoutReqs } = usePayoutRequests(txPage);

  const [editBank, setEditBank] = useState(false);
  const [form, setForm] = useState({ account_number: '', account_holder: '', bank_name: '', bank_branch: '' });
  const [payoutAmount, setPayoutAmount] = useState(200000);

  const earningsData = (earnings as Record<string, unknown>) || {};
  const bankData = (bankAccount as Record<string, unknown>) || null;
  const reqs = ((payoutReqs as { data?: Record<string, unknown>[] })?.data) || [];
  const reqsTotal = (payoutReqs as { total?: number })?.total || 0;

  const available = Math.max(0, ((earningsData.total_earned as number) || 0) - ((earningsData.total_paid as number) || 0));

  const handleSaveBank = async () => {
    try {
      await updateBank.mutateAsync(form);
      toast('Đã lưu thông tin ngân hàng', 'success');
      setEditBank(false);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Lưu thất bại', 'error');
    }
  };

  const handlePayout = async () => {
    try {
      await createPayout.mutateAsync(payoutAmount);
      toast('Đã gửi yêu cầu rút tiền!', 'success');
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Gửi yêu cầu thất bại', 'error');
    }
  };

  if (earningsLoading || bankLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-[800px]">
      <h1 className="text-xl font-bold mb-6">Thu nhập</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-accent">{Intl.NumberFormat('vi-VN').format((earningsData.total_earned as number) || 0)}đ</div>
          <div className="text-xs text-text-tertiary mt-1">Tổng đã kiếm</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{Intl.NumberFormat('vi-VN').format((earningsData.total_paid as number) || 0)}đ</div>
          <div className="text-xs text-text-tertiary mt-1">Đã rút</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{Intl.NumberFormat('vi-VN').format(available)}đ</div>
          <div className="text-xs text-text-tertiary mt-1">Có thể rút</div>
        </div>
      </div>

      <div className="bg-bg-card border border-border rounded-radius-lg p-6 mb-8">
        <h3 className="text-sm font-semibold mb-4">Rút tiền</h3>
        <div className="mb-4">
          <label className="block text-xs text-text-tertiary mb-1">Số tiền (tối thiểu 200,000đ)</label>
          <input
            type="number"
            value={payoutAmount}
            onChange={e => setPayoutAmount(Math.max(200000, parseInt(e.target.value) || 0))}
            min={200000}
            max={available}
            className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent"
          />
        </div>
        <Button
          onClick={handlePayout}
          loading={createPayout.isPending}
          disabled={available < 200000 || payoutAmount < 200000 || payoutAmount > available}
        >
          Gửi yêu cầu rút tiền
        </Button>
      </div>

      <div className="bg-bg-card border border-border rounded-radius-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Thông tin ngân hàng</h3>
          <Button variant="ghost" size="sm" onClick={() => { setEditBank(!editBank); if (!editBank && bankData) { setForm({ account_number: String((bankData as Record<string, unknown>).account_number || ''), account_holder: String((bankData as Record<string, unknown>).account_holder || ''), bank_name: String((bankData as Record<string, unknown>).bank_name || ''), bank_branch: String((bankData as Record<string, unknown>).bank_branch || '') }); } }}>
            {editBank ? 'Hủy' : 'Sửa'}
          </Button>
        </div>
        {editBank ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-text-tertiary mb-1">Tên ngân hàng</label>
              <input type="text" value={form.bank_name} onChange={e => setForm({...form, bank_name: e.target.value})} className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent" placeholder="VD: Vietcombank, Techcombank..." />
            </div>
            <div>
              <label className="block text-xs text-text-tertiary mb-1">Số tài khoản</label>
              <input type="text" value={form.account_number} onChange={e => setForm({...form, account_number: e.target.value})} className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent" placeholder="Số tài khoản" />
            </div>
            <div>
              <label className="block text-xs text-text-tertiary mb-1">Chủ tài khoản</label>
              <input type="text" value={form.account_holder} onChange={e => setForm({...form, account_holder: e.target.value})} className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent" placeholder="Tên chủ tài khoản" />
            </div>
            <div>
              <label className="block text-xs text-text-tertiary mb-1">Chi nhánh (không bắt buộc)</label>
              <input type="text" value={form.bank_branch} onChange={e => setForm({...form, bank_branch: e.target.value})} className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent" placeholder="Chi nhánh" />
            </div>
            <Button onClick={handleSaveBank} loading={updateBank.isPending} disabled={!form.account_number || !form.account_holder || !form.bank_name}>Lưu</Button>
          </div>
        ) : bankData ? (
          <div className="text-sm space-y-1">
            <p><span className="text-text-tertiary">Ngân hàng:</span> {String((bankData as Record<string, unknown>).bank_name || '')}</p>
            <p><span className="text-text-tertiary">Số TK:</span> {String((bankData as Record<string, unknown>).account_number || '')}</p>
            <p><span className="text-text-tertiary">Chủ TK:</span> {String((bankData as Record<string, unknown>).account_holder || '')}</p>
            {!!(bankData as Record<string, unknown>).bank_branch && <p><span className="text-text-tertiary">Chi nhánh:</span> {String((bankData as Record<string, unknown>).bank_branch)}</p>}
          </div>
        ) : (
          <p className="text-xs text-text-tertiary">Chưa có thông tin ngân hàng. Bấm "Sửa" để nhập.</p>
        )}
      </div>

      <h3 className="text-sm font-semibold mb-4">Lịch sử rút tiền</h3>
      {reqs.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase text-text-tertiary">Số tiền</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase text-text-tertiary">Trạng thái</th>
                <th className="text-right px-4 py-3 font-semibold text-xs uppercase text-text-tertiary">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {reqs.map((r: Record<string, unknown>) => (
                <tr key={String(r.id || '')} className="border-b border-border hover:bg-accent-light">
                  <td className="px-4 py-3 font-medium">{Intl.NumberFormat('vi-VN').format(Number(r.amount || 0))}đ</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      r.status === 'completed' ? 'bg-green-100 text-green-800' :
                      r.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                      r.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {r.status === 'pending' ? 'Chờ xử lý' : r.status === 'approved' ? 'Đã duyệt' : r.status === 'completed' ? 'Hoàn tất' : 'Từ chối'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-text-tertiary">{String(r.created_at || '').slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-border">
            <Pagination page={txPage} perPage={20} total={reqsTotal} onPageChange={setTxPage} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-tertiary">Chưa có yêu cầu rút tiền nào.</p>
      )}
    </div>
  );
}
