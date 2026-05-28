'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface HistoryEntry {
  chapter_id: string;
  story_id: string;
  progress: number;
  last_read_at: string;
  chapters: { chapter_number: number; title: string };
  stories: { title: string; slug: string; cover_url: string | null };
}

interface HistoryResponse {
  data: HistoryEntry[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

interface ContinueReadingEntry {
  chapter_id: string;
  story_id: string;
  progress: number;
  last_read_at: string;
  chapters: { chapter_number: number; title: string };
  stories: { title: string; slug: string; cover_url: string | null };
}

export function useSaveProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: { chapter_id: string; story_id: string; progress: number }) =>
      api.post<void>('/api/v1/reading/progress', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reading-history'] });
      queryClient.invalidateQueries({ queryKey: ['reading-continue'] });
    },
  });
}

export function useReadingHistory(page = 1) {
  return useQuery({
    queryKey: ['reading-history', page],
    queryFn: () => api.get<HistoryResponse>(`/api/v1/reading/history?page=${page}`),
  });
}

export function useContinueReading() {
  return useQuery({
    queryKey: ['reading-continue'],
    queryFn: () => api.get<ContinueReadingEntry[]>('/api/v1/reading/continue'),
  });
}
