import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class ReportService {
  async create(reporterId: string, reportedId: string, reason: string) {
    const { data, error } = await supabase
      .from('user_reports')
      .insert({ reporter_id: reporterId, reported_id: reportedId, reason })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async list(page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const { data, error, count } = await supabase
      .from('user_reports')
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

  async resolve(id: string) {
    const { error } = await supabase
      .from('user_reports')
      .update({ status: 'resolved' })
      .eq('id', id);
    if (error) throw error;
    return { success: true };
  }
}
