'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

export function useBorders() {
  return useQuery({
    queryKey: ['borders'],
    queryFn: () => api.get<ApiData[]>('/api/v1/shop/borders'),
  });
}

export function useMyBorders() {
  return useQuery({
    queryKey: ['my-borders'],
    queryFn: () => api.get<ApiData[]>('/api/v1/shop/my-borders'),
  });
}

export function useBuyItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { item_id: string; item_type: string }) =>
      api.post<ApiData>('/api/v1/shop/buy-item', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-borders'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
}
