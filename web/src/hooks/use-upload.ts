'use client';

import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

export function useBatchUpload() {
  return useMutation({
    mutationFn: (data: { story_slug: string; content: string }) =>
      api.post<ApiData>('/api/v1/upload/txt', data),
  });
}
