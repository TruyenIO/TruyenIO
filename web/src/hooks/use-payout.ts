'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function useEarnings() {
  return useQuery({
    queryKey: ['author-earnings'],
    queryFn: () => api.get('/api/v1/author/earnings'),
  });
}

export function useBankAccount() {
  return useQuery({
    queryKey: ['bank-account'],
    queryFn: () => api.get('/api/v1/author/bank-account'),
  });
}

export function useUpdateBankAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { account_number: string; account_holder: string; bank_name: string; bank_branch?: string }) =>
      api.patch('/api/v1/author/bank-account', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bank-account'] }),
  });
}

export function useCreatePayoutRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) =>
      api.post('/api/v1/author/payout-requests', { amount }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['author-earnings'] }),
  });
}

export function usePayoutRequests(page = 1) {
  return useQuery({
    queryKey: ['payout-requests', page],
    queryFn: () => api.get(`/api/v1/author/payout-requests?page=${page}`),
  });
}
