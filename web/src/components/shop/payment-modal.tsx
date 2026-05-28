'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { useCreateTopup } from '@/hooks/use-payment';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  packageId: string;
  label: string;
  gold: number;
  price: number;
}

export function PaymentModal({ open, onClose, packageId, label, gold, price }: PaymentModalProps) {
  const searchParams = useSearchParams();
  const createTopup = useCreateTopup();
  const { toast } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle');

  const vnpResponseCode = searchParams.get('vnp_ResponseCode');
  const callbackStatus = searchParams.get('status');
  const callbackMessage = searchParams.get('message');

  useEffect(() => {
    if (vnpResponseCode === '00') setPaymentStatus('success');
    else if (vnpResponseCode && vnpResponseCode !== '00') setPaymentStatus('failed');
    else if (callbackStatus === 'success') setPaymentStatus('success');
    else if (callbackStatus === 'failed') setPaymentStatus('failed');
  }, [vnpResponseCode, callbackStatus]);

  const handleConfirm = async () => {
    setPaymentStatus('pending');
    try {
      const result = await createTopup.mutateAsync(packageId);
      window.location.href = result.vnpay_url;
    } catch (err) {
      setPaymentStatus('failed');
      toast(err instanceof ApiError ? err.message : 'Tạo giao dịch thất bại', 'error');
    }
  };

  const handleRetry = () => {
    setPaymentStatus('idle');
  };

  const handleClose = () => {
    setPaymentStatus('idle');
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Xác nhận thanh toán">
      {paymentStatus === 'success' && (
        <div className="flex flex-col items-center py-6 gap-3">
          <div className="size-14 rounded-full bg-[#16a34a]/10 flex items-center justify-center">
            <span className="text-2xl text-[#16a34a]">✓</span>
          </div>
          <p className="text-sm font-semibold text-text">Nạp xu thành công!</p>
          <p className="text-xs text-text-tertiary">
            {gold.toLocaleString()} Xu đã được thêm vào tài khoản của bạn.
          </p>
          <Button size="sm" variant="primary" onClick={handleClose}>
            Đóng
          </Button>
        </div>
      )}

      {paymentStatus === 'failed' && (
        <div className="flex flex-col items-center py-6 gap-3">
          <div className="size-14 rounded-full bg-[#dc2626]/10 flex items-center justify-center">
            <span className="text-2xl text-[#dc2626]">✕</span>
          </div>
          <p className="text-sm font-semibold text-text">Nạp xu thất bại</p>
          <p className="text-xs text-text-tertiary text-center">
            {callbackMessage || 'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.'}
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={handleClose}>
              Đóng
            </Button>
            <Button size="sm" variant="primary" onClick={handleRetry}>
              Thử lại
            </Button>
          </div>
        </div>
      )}

      {paymentStatus === 'idle' && (
        <div className="space-y-5">
          <div className="bg-bg rounded-radius-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Gói</span>
              <span className="text-text font-medium">{label}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Số Xu</span>
              <span className="text-accent font-semibold">{gold.toLocaleString()} Xu</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Số tiền</span>
              <span className="text-text font-semibold">{price.toLocaleString()}₫</span>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handleConfirm} loading={createTopup.isPending}>
            Xác nhận thanh toán
          </Button>

          <p className="text-[11px] text-text-tertiary text-center">
            Bạn sẽ được chuyển đến cổng thanh toán VNPay để hoàn tất giao dịch.
          </p>
        </div>
      )}
    </Modal>
  );
}
