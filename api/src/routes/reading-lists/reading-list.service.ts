import { supabase } from '../../db/supabase.js';
import { NotFoundError, ForbiddenError } from '../../utils/errors.js';

export class ReadingListService {
  async listByUser(userId: string) {
    const { data, error } = await supabase
      .from('reading_lists')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async create(userId: string, name: string, isPublic = false) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const { data, error } = await supabase
      .from('reading_lists')
      .insert({ user_id: userId, name, slug, is_public: isPublic })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(userId: string, listId: string) {
    const { data: list } = await supabase
      .from('reading_lists')
      .select('user_id')
      .eq('id', listId)
      .single();
    if (!list) throw new NotFoundError('ReadingList', listId);
    if (list.user_id !== userId) throw new ForbiddenError();
    await supabase.from('reading_list_items').delete().eq('list_id', listId);
    await supabase.from('reading_lists').delete().eq('id', listId);
    return { success: true };
  }

  async addItem(userId: string, listId: string, storyId: string) {
    const { data: list } = await supabase
      .from('reading_lists')
      .select('user_id')
      .eq('id', listId)
      .single();
    if (!list) throw new NotFoundError('ReadingList', listId);
    if (list.user_id !== userId) throw new ForbiddenError();
    const { data, error } = await supabase
      .from('reading_list_items')
      .insert({ list_id: listId, story_id: storyId })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async removeItem(userId: string, itemId: string) {
    const { data: item } = await supabase
      .from('reading_list_items')
      .select('list_id')
      .eq('id', itemId)
      .single();
    if (!item) throw new NotFoundError('Item', itemId);
    const { data: list } = await supabase
      .from('reading_lists')
      .select('user_id')
      .eq('id', item.list_id)
      .single();
    if (!list || list.user_id !== userId) throw new ForbiddenError();
    await supabase.from('reading_list_items').delete().eq('id', itemId);
    return { success: true };
  }

  async getListWithItems(listId: string) {
    const { data: list } = await supabase
      .from('reading_lists')
      .select('*')
      .eq('id', listId)
      .single();
    if (!list) throw new NotFoundError('ReadingList', listId);
    const { data: items } = await supabase
      .from('reading_list_items')
      .select('*, story:story_id(*)')
      .eq('list_id', listId)
      .order('added_at', { ascending: false });
    return { ...list, items: items || [] };
  }
}
