'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet, useTransactions, useExchange } from '@/hooks/use-wallet';
import { useAchievements } from '@/hooks/use-achievements';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ApiError, api } from '@/lib/api-client';

type WalletData = Record<string, unknown>;
type TxData = Record<string, unknown>;
type AchievementItem = { id: string; achievement_key: string; name: string; earned_at: string };

interface CheckinStatus {
  checked_in_today: boolean;
  streak: number;
}

interface CheckinResponse {
  streak: number;
  reward: number;
}

interface ReferralInfo {
  referral_code: string;
  referral_count: number;
  referral_bonus: number;
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const [txPage, setTxPage] = useState(1);
  const { data: txs } = useTransactions(txPage);
  const exchange = useExchange();
  const { toast } = useToast();
  const w = (wallet || {}) as WalletData;
  const txList = ((txs as TxData)?.data || []) as TxData[];

  const { data: checkinStatus, isLoading: checkinLoading } = useQuery<CheckinStatus>({
    queryKey: ['checkin-status'],
    queryFn: () => api.get<CheckinStatus>('/api/v1/gamification/checkin'),
  });

  const checkinMutation = useMutation<CheckinResponse>({
    mutationFn: () => api.post<CheckinResponse>('/api/v1/gamification/checkin'),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['checkin-status'] });
      toast(`Điểm danh thành công! Streak: ${data.streak}, Thưởng: ${data.reward}`, 'success');
    },
    onError: (err: unknown) => {
      toast(err instanceof ApiError ? err.message : 'Điểm danh thất bại', 'error');
    },
  });

  const { data: achievementsData, isLoading: achievementsLoading } = useAchievements();
  const achievements = ((achievementsData as { data: AchievementItem[] } | undefined)?.data || []) as AchievementItem[];
  const { data: referralInfo, isLoading: referralLoading } = useQuery<ReferralInfo>({
    queryKey: ['referral-info'],
    queryFn: () => api.get<ReferralInfo>('/api/v1/referral/info'),
  });

  const handleCopyReferral = () => {
    if (referralInfo?.referral_code) {
      navigator.clipboard.writeText(referralInfo.referral_code);
      toast('Đã sao chép mã giới thiệu!', 'success');
    }
  };

  const handleExchange = async () => {
    try {
      await exchange.mutateAsync();
      toast('Đổi Silver → Gold thành công!', 'success');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Đổi thất bại', 'error');
    }
  };

  if (walletLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-radius" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-accent">{String(w.gold_xu || 0)}</div>
          <div className="text-[11px] text-text-tertiary uppercase tracking-wide mt-1">Gold Xu</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{String(w.silver_xu || 0)}</div>
          <div className="text-[11px] text-text-tertiary uppercase tracking-wide mt-1">Silver Xu</div>
        </div>
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <div className="text-2xl font-bold text-text">{String(w.total_spent || 0)}</div>
          <div className="text-[11px] text-text-tertiary uppercase tracking-wide mt-1">Tổng đã tiêu</div>
        </div>
      </div>

      <div className="flex gap-3 mb-8">
        <Button onClick={handleExchange} loading={exchange.isPending} variant="outline">
          Đổi Silver → Gold (100:1)
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div className="bg-bg-card border border-border rounded-radius p-4">
          <h3 className="text-sm font-semibold mb-3">Điểm danh hàng ngày</h3>
          {checkinLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-text-tertiary">
                  {checkinStatus?.checked_in_today
                    ? '✅ Đã điểm danh hôm nay'
                    : 'Chưa điểm danh hôm nay'}
                </div>
                <div className="text-xs text-text-tertiary mt-1">
                  Streak: <span className="text-accent font-semibold">{checkinStatus?.streak || 0}</span> ngày
                </div>
              </div>
              <Button
                onClick={() => checkinMutation.mutate()}
                loading={checkinMutation.isPending}
                disabled={checkinStatus?.checked_in_today}
                variant={checkinStatus?.checked_in_today ? 'outline' : 'primary'}
              >
                {checkinStatus?.checked_in_today ? 'Đã điểm danh' : 'Điểm danh hôm nay'}
              </Button>
            </div>
          )}
        </div>

        <div className="bg-bg-card border border-border rounded-radius p-4">
          <h3 className="text-sm font-semibold mb-3">Mời bạn bè</h3>
          {referralLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : referralInfo ? (
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-text-tertiary">
                  Mã giới thiệu: <span className="text-accent font-semibold tracking-wider">{referralInfo.referral_code}</span>
                </div>
                <div className="text-xs text-text-tertiary mt-1">
                  Đã mời: <span className="font-semibold">{referralInfo.referral_count}</span> bạn · Thưởng: <span className="font-semibold">{referralInfo.referral_bonus}</span>
                </div>
              </div>
              <Button onClick={handleCopyReferral} variant="outline" size="sm">
                Sao chép
              </Button>
            </div>
          ) : (
            <EmptyState title="Không có thông tin giới thiệu" />
          )}
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-sm font-semibold mb-3">Thành tích</h3>
        {achievementsLoading ? (
          <div className="flex gap-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-20 rounded-radius" />)}
          </div>
        ) : achievements.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {achievements.map((a) => (
              <div key={a.id} className="bg-bg-card border border-border rounded-radius-lg px-3 py-2 text-center min-w-[80px]">
                <div className="text-lg">🏆</div>
                <div className="text-[10px] font-medium text-text-secondary truncate max-w-[80px]">{a.name}</div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Chưa có thành tích nào" description="Đọc truyện và tham gia hoạt động để nhận thành tích" />
        )}
      </div>

      <h2 className="text-lg font-semibold mb-4">Lịch sử giao dịch</h2>
      {txList.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden max-w-[600px]">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-bg">
                <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Mô tả</th>
                <th className="text-right px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Số xu</th>
                <th className="text-right px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {txList.map((tx: TxData) => (
                <tr key={String(tx.id || '')} className="border-t border-border hover:bg-accent-light">
                  <td className="px-4 py-3">{String(tx.description || tx.type || '')}</td>
                  <td className={`px-4 py-3 text-right font-medium ${Number(tx.amount || 0) > 0 ? 'text-[#16a34a]' : 'text-[#dc2626]'}`}>
                    {Number(tx.amount || 0) > 0 ? '+' : ''}{String(tx.amount || 0)} {String(tx.currency || '')}
                  </td>
                  <td className="px-4 py-3 text-right text-text-tertiary">
                    {String(tx.created_at || '').slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between items-center px-4 py-3 border-t border-border">
            <span className="text-[11px] text-text-tertiary">
              {String((txs as TxData)?.total || 0)} giao dịch
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={txPage <= 1} onClick={() => setTxPage(txPage - 1)}>
                ‹
              </Button>
              <Button variant="outline" size="sm" disabled={!((txs as TxData)?.has_more)} onClick={() => setTxPage(txPage + 1)}>
                ›
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState title="Chưa có giao dịch nào" description="Các giao dịch nạp và chi tiêu xu sẽ hiển thị ở đây" />
      )}
    </div>
  );
}
