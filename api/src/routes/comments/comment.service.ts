import { supabase } from '../../db/supabase.js';
import { NotFoundError, ForbiddenError } from '../../utils/errors.js';

export class CommentService {
  async listByChapter(chapterId: string, page = 1, perPage = 20) {
    const from = (page - 1) * perPage;

    const { data: topLevel, error, count } = await supabase
      .from('comments')
      .select('*, users:user_id(display_name, avatar_url)', { count: 'exact' })
      .eq('chapter_id', chapterId)
      .eq('status', 'visible')
      .is('parent_id', null)
      .order('created_at', { ascending: true })
      .range(from, from + perPage - 1);

    if (error) throw error;

    const ids = (topLevel || []).map(c => c.id);
    if (ids.length === 0) {
      return { data: [], total: 0, page, per_page: perPage, has_more: false };
    }

    const { data: replies } = await supabase
      .from('comments')
      .select('*, users:user_id(display_name, avatar_url)')
      .eq('status', 'visible')
      .in('parent_id', ids)
      .order('created_at', { ascending: true });

    const data = (topLevel || []).map(c => ({
      ...c,
      replies: (replies || []).filter(r => r.parent_id === c.id),
    }));

    return {
      data,
      total: count || 0,
      page,
      per_page: perPage,
      has_more: count ? from + perPage < count : false,
    };
  }

  async create(userId: string, chapterId: string, content: string, parentId?: string) {
    const isSpoiler = content.toLowerCase().includes('spoiler');

    const { data, error } = await supabase
      .from('comments')
      .insert({
        user_id: userId,
        chapter_id: chapterId,
        content,
        parent_id: parentId || null,
        is_spoiler: isSpoiler,
      })
      .select('*, users:user_id(display_name, avatar_url)')
      .single();

    if (error) throw error;
    return { ...data, replies: [] };
  }

  async vote(userId: string, commentId: string, vote: number) {
    if (vote === 0) {
      await supabase.from('comment_votes').delete().eq('user_id', userId).eq('comment_id', commentId);
    } else {
      await supabase.from('comment_votes').upsert(
        { user_id: userId, comment_id: commentId, vote },
        { onConflict: 'user_id,comment_id' },
      );
    }

    const { data: sumData } = await supabase
      .from('comment_votes')
      .select('vote')
      .eq('comment_id', commentId);

    const upvotes = (sumData || []).reduce((sum, r) => sum + (r.vote ?? 0), 0);

    await supabase.from('comments').update({ upvotes }).eq('id', commentId);

    return { success: true, upvotes };
  }

  async delete(userId: string, commentId: string, isAdmin = false) {
    const { data: comment } = await supabase
      .from('comments')
      .select('user_id')
      .eq('id', commentId)
      .single();

    if (!comment) throw new NotFoundError('Comment', commentId);
    if (!isAdmin && comment.user_id !== userId) {
      throw new ForbiddenError('You can only delete your own comments');
    }

    await supabase.from('comments').update({ status: 'hidden' }).eq('id', commentId);
    return { success: true };
  }
}
