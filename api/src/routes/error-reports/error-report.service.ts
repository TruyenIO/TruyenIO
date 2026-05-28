import { supabase } from '../../db/supabase.js';

export class ErrorReportService {
  async create(userId: string, chapterId: string, description: string) {
    const { data, error } = await supabase
      .from('chapter_error_reports')
      .insert({ user_id: userId, chapter_id: chapterId, description })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async list(page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const { data, error, count } = await supabase
      .from('chapter_error_reports')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + perPage - 1);
    if (error) throw error;
    return {
      data: data || [],
      total: count || 0,
      page,
      per_page: perPage,
      has_more: count ? from + perPage < count : false,
    };
  }
}
