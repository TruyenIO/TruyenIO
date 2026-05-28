'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

type ApiData = Record<string, unknown>;

export function useComments(chapterId: string, page = 1) {
  return useQuery({
    queryKey: ['comments', chapterId, page],
    queryFn: () => api.get<ApiData>(`/api/v1/chapters/${chapterId}/comments?page=${page}`),
    enabled: !!chapterId,
  });
}

export function useCreateComment(chapterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; parent_id?: string }) =>
      api.post(`/api/v1/chapters/${chapterId}/comments`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', chapterId] }),
  });
}

export function useDeleteComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => api.delete(`/api/v1/comments/${commentId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments'] }),
  });
}
