'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface SearchParams {
  q?: string;
  genre?: string;
  sort?: string;
  page?: number;
}

export function useSearch(params: SearchParams) {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('search', params.q);
  if (params.genre) searchParams.set('genre', params.genre);
  if (params.sort) searchParams.set('sort', params.sort);
  if (params.page) searchParams.set('page', String(params.page));

  return useQuery({
    queryKey: ['search', params],
    queryFn: () => api.get<any>(`/api/v1/stories?${searchParams}`),
    enabled: !!params.q,
  });
}
