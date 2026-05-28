import { supabase } from '../../db/supabase.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface HistoryItem {
  chapter_id: string;
  story_id: string;
  progress: number;
  last_read_at: string;
  chapters: { chapter_number: number; title: string };
  stories: { title: string; slug: string; cover_url: string | null };
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

export class ReadingService {
  async saveProgress(userId: string, chapterId: string, storyId: string, progress: number) {
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('reading_history')
      .upsert({
        user_id: userId,
        chapter_id: chapterId,
        story_id: storyId,
        progress,
        last_read_at: now,
      }, { onConflict: 'user_id, chapter_id' })
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async getHistory(userId: string, page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    const { data, error, count } = await supabase
      .from('reading_history')
      .select(`
        chapter_id,
        story_id,
        progress,
        last_read_at,
        chapters!inner(chapter_number, title),
        stories!inner(title, slug, cover_url)
      `, { count: 'exact' })
      .eq('user_id', userId)
      .order('last_read_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    const mapped = (data || []).map((item: Record<string, any>) => ({
      ...item,
      chapters: Array.isArray(item.chapters) ? item.chapters[0] : item.chapters,
      stories: Array.isArray(item.stories) ? item.stories[0] : item.stories,
    }));

    return {
      data: mapped as HistoryItem[],
      total: count || 0,
      page,
      per_page: perPage,
      has_more: count ? from + perPage < count : false,
    };
  }

  async getContinueReading(userId: string) {
    const { data, error } = await supabase
      .from('reading_history')
      .select(`
        chapter_id,
        story_id,
        progress,
        last_read_at,
        chapters!inner(chapter_number, title),
        stories!inner(title, slug, cover_url)
      `)
      .eq('user_id', userId)
      .order('last_read_at', { ascending: false });

    if (error) throw error;

    const mapped = (data || []).map((item: Record<string, any>) => ({
      ...item,
      chapters: Array.isArray(item.chapters) ? item.chapters[0] : item.chapters,
      stories: Array.isArray(item.stories) ? item.stories[0] : item.stories,
    })) as HistoryItem[];

    const seen = new Set<string>();
    const unique = mapped.filter(item => {
      if (seen.has(item.story_id)) return false;
      seen.add(item.story_id);
      return true;
    });

    return unique.slice(0, 10);
  }
}
