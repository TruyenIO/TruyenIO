import { supabase } from '../../db/supabase.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { NotFoundError, UnauthorizedError } from '../../utils/errors.js';

export class UserService {
  async getProfile(userId: string) {
    const { data: user } = await supabase
      .from('users')
      .select('id, email, username, display_name, avatar_url, role, trust_score, email_verified, created_at, updated_at')
      .eq('id', userId)
      .single();

    if (!user) throw new NotFoundError('User', userId);
    return user;
  }

  async updateProfile(userId: string, data: { display_name?: string; avatar_url?: string }) {
    const updates: Record<string, string> = {};
    if (data.display_name !== undefined) updates.display_name = data.display_name;
    if (data.avatar_url !== undefined) updates.avatar_url = data.avatar_url;
    updates.updated_at = new Date().toISOString();

    const { data: user, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select('id, email, username, display_name, avatar_url, role, created_at, updated_at')
      .single();

    if (error) throw error;
    if (!user) throw new NotFoundError('User', userId);
    return user;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const { data: user } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', userId)
      .single();

    if (!user) throw new NotFoundError('User', userId);

    const valid = await verifyPassword(currentPassword, user.password_hash);
    if (!valid) throw new UnauthorizedError('Mật khẩu hiện tại không đúng');

    const password_hash = await hashPassword(newPassword);
    await supabase.from('users').update({ password_hash, updated_at: new Date().toISOString() }).eq('id', userId);

    return { success: true };
  }

  async getReadingHistory(userId: string, page = 1, perPage = 20) {
    const from = (page - 1) * perPage;

    const { data, error, count } = await supabase
      .from('reading_history')
      .select('*, stories:story_id(cover_url, title, slug), chapters:chapter_id(chapter_number)', { count: 'exact' })
      .eq('user_id', userId)
      .order('last_read_at', { ascending: false })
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
