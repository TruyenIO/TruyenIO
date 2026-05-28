'use client';

import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

interface TopupResponse {
  vnpay_url: string;
  txn_ref: string;
}

export function useCreateTopup() {
  return useMutation({
    mutationFn: (packageId: string) =>
      api.post<TopupResponse>('/api/v1/payment/topup', { package_id: packageId }),
  });
}

export function useCheckTransaction() {
  return useMutation({
    mutationFn: (txnRef: string) =>
      api.post<ApiData>('/api/v1/payment/check-transaction', { txn_ref: txnRef }),
  });
}
