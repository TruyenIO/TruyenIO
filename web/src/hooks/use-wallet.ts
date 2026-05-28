'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

export function useWallet() {
  return useQuery({
    queryKey: ['wallet'],
    queryFn: () => api.get<ApiData>('/api/v1/xu/wallet'),
  });
}

export function useTransactions(page = 1) {
  return useQuery({
    queryKey: ['transactions', page],
    queryFn: () => api.get<ApiData>(`/api/v1/xu/transactions?page=${page}`),
  });
}

export function useExchange() {
  return useMutation({
    mutationFn: () => api.post<ApiData>('/api/v1/xu/exchange'),
  });
}
