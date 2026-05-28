'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function useVoteComment(chapterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, vote }: { commentId: string; vote: 1 | -1 | 0 }) =>
      api.post(`/api/v1/comments/${commentId}/vote`, { vote }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', chapterId] }),
  });
}
