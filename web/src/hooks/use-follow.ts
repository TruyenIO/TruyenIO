'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function useIsFollowed(storyId: string) {
  return useQuery({
    queryKey: ['follow', storyId],
    queryFn: () => api.get<{ followed: boolean }>(`/api/v1/stories/${storyId}/follow`),
    enabled: !!storyId,
  });
}

export function useFollow(storyId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (follow: boolean) =>
      follow ? api.post(`/api/v1/stories/${storyId}/follow`) : api.delete(`/api/v1/stories/${storyId}/follow`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['follow', storyId] }),
  });
}
