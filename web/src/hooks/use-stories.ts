'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

interface StoryCard {
  id: string; title: string; slug: string; cover_url: string | null;
  avg_rating: number; chapter_count: number; latest_chapter_num: number | null;
  genres: string[];
}

interface StoryListResponse {
  data: StoryCard[]; total: number; page: number; per_page: number; has_more: boolean;
}

type ApiData = Record<string, unknown>;

export function useStories(params: { page?: number; sort?: string } = {}) {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.sort) searchParams.set('sort', params.sort);

  return useQuery({
    queryKey: ['stories', params],
    queryFn: () => api.get<StoryListResponse>(`/api/v1/stories?${searchParams}`),
  });
}

export function useStory(slug: string) {
  return useQuery({
    queryKey: ['story', slug],
    queryFn: () => api.get<ApiData>(`/api/v1/stories/${slug}`),
    enabled: !!slug,
  });
}

export function useChapters(slug: string) {
  return useQuery({
    queryKey: ['chapters', slug],
    queryFn: () => api.get<ApiData[]>(`/api/v1/stories/${slug}/chapters`),
    enabled: !!slug,
  });
}

export function useChapter(slug: string, chapterNum: number) {
  return useQuery({
    queryKey: ['chapter', slug, chapterNum],
    queryFn: () => api.get<ApiData>(`/api/v1/stories/${slug}/chapters/${chapterNum}`),
    enabled: !!slug && !!chapterNum,
  });
}
