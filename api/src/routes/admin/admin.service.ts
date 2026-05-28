import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class AdminService {
  async getDashboardStats() {
    const [users, stories, chapters, transactions] = await Promise.all([
      supabase.from('users').select('id, created_at'),
      supabase.from('stories').select('id, is_verified'),
      supabase.from('chapters').select('id, status'),
      supabase.from('transactions').select('id, amount, currency, type, created_at'),
    ]);

    return {
      total_users: users.data?.length || 0,
      new_users_today: users.data?.filter(u =>
        new Date(u.created_at) >= new Date(Date.now() - 86400000),
      ).length || 0,
      total_stories: stories.data?.length || 0,
      pending_stories: stories.data?.filter(s => !s.is_verified).length || 0,
      total_chapters: chapters.data?.length || 0,
      published_chapters: chapters.data?.filter(c => c.status === 'published').length || 0,
      total_revenue: transactions.data
        ?.filter(t => t.type === 'topup' && t.currency === 'gold')
        .reduce((sum, t) => sum + t.amount, 0) || 0,
      total_transactions: transactions.data?.length || 0,
    };
  }

  async listUsers(page = 1, perPage = 20, search?: string, role?: string) {
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = supabase
      .from('users')
      .select('*', { count: 'exact' });

    if (search) {
      query = query.or(`username.ilike.%${search}%,email.ilike.%${search}%`);
    }
    if (role) {
      query = query.eq('role', role);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    return {
      data: data || [],
      total: count || 0,
      page,
      per_page: perPage,
      has_more: count ? from + perPage < count : false,
    };
  }

  async updateUserRole(userId: string, role: string) {
    const { data, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new NotFoundError('User', userId);
    return data;
  }

  async banUser(userId: string, reason: string) {
    const bannedUntil = new Date(Date.now() + 365 * 86400000).toISOString();
    const { data, error } = await supabase
      .from('users')
      .update({
        banned_until: bannedUntil,
        moderation_note: reason,
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new NotFoundError('User', userId);
    return data;
  }

  async listStoriesForModeration(page = 1, perPage = 20, status?: string) {
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = supabase
      .from('stories')
      .select('*, author:users!stories_author_id_fkey(username, display_name)', { count: 'exact' })
      .eq('is_verified', false);

    if (status === 'rejected') {
      query = query.not('moderation_note', 'is', null);
    } else if (status === 'pending') {
      query = query.is('moderation_note', null);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    return {
      data: data || [],
      total: count || 0,
      page,
      per_page: perPage,
      has_more: count ? from + perPage < count : false,
    };
  }

  async approveStory(storyId: string) {
    const { data, error } = await supabase
      .from('stories')
      .update({ is_verified: true, moderation_note: null })
      .eq('id', storyId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new NotFoundError('Story', storyId);
    return data;
  }

  async rejectStory(storyId: string, reason: string) {
    const { data, error } = await supabase
      .from('stories')
      .update({ is_verified: false, moderation_note: reason })
      .eq('id', storyId)
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new NotFoundError('Story', storyId);
    return data;
  }

  async getSystemConfig() {
    const { data, error } = await supabase
      .from('system_config')
      .select('*')
      .order('key');

    if (error) throw error;
    return data || [];
  }

  async updateSystemConfig(key: string, value: unknown) {
    const { data, error } = await supabase
      .from('system_config')
      .upsert({ key, value: JSON.parse(JSON.stringify(value)) })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
