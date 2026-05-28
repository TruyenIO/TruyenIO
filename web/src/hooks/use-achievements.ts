'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface Achievement {
  id: string;
  achievement_key: string;
  name: string;
  earned_at: string;
}

export function useAchievements() {
  return useQuery({
    queryKey: ['achievements'],
    queryFn: () => api.get<{ data: Achievement[] }>('/api/v1/gamification/achievements'),
  });
}
