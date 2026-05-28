import { supabase } from '../../db/supabase.js';

export class FollowService {
  async follow(userId: string, storyId: string) {
    const { error } = await supabase
      .from('story_follows')
      .insert({ user_id: userId, story_id: storyId });

    if (error) {
      if (error.code === '23505') return { success: true, followed: true };
      throw error;
    }

    const { count } = await supabase
      .from('story_follows')
      .select('*', { count: 'exact', head: true })
      .eq('story_id', storyId);

    await supabase
      .from('stories')
      .update({ follow_count: count || 0 })
      .eq('id', storyId);

    return { success: true, followed: true };
  }

  async unfollow(userId: string, storyId: string) {
    const { error } = await supabase
      .from('story_follows')
      .delete()
      .eq('user_id', userId)
      .eq('story_id', storyId);
    if (error) throw error;

    const { count } = await supabase
      .from('story_follows')
      .select('*', { count: 'exact', head: true })
      .eq('story_id', storyId);

    await supabase
      .from('stories')
      .update({ follow_count: count || 0 })
      .eq('id', storyId);

    return { success: true, followed: false };
  }

  async isFollowed(userId: string, storyId: string) {
    const { data } = await supabase
      .from('story_follows')
      .select('id')
      .eq('user_id', userId)
      .eq('story_id', storyId)
      .maybeSingle();
    return { followed: !!data };
  }
}
