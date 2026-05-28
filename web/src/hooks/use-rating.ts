'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export function useUserRating(storyId: string) {
  return useQuery({
    queryKey: ['rating', storyId],
    queryFn: () => api.get<{ rating: number | null }>(`/api/v1/stories/${storyId}/rating`),
    enabled: !!storyId,
  });
}

export function useRateStory(storyId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (rating: number) =>
      api.post(`/api/v1/stories/${storyId}/rate`, { rating }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rating', storyId] });
      qc.invalidateQueries({ queryKey: ['story', storyId] });
    },
  });
}
