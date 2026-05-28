import { supabase } from '../../db/supabase.js';

export class RatingService {
  async rate(userId: string, storyId: string, rating: number) {
    if (rating < 1 || rating > 5) throw new Error('Rating must be between 1 and 5');

    const { error } = await supabase
      .from('story_ratings')
      .upsert(
        { user_id: userId, story_id: storyId, rating, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,story_id' }
      );
    if (error) throw error;

    const { data } = await supabase
      .from('story_ratings')
      .select('rating')
      .eq('story_id', storyId);

    const avg = data && data.length > 0
      ? Math.round((data.reduce((s, r) => s + r.rating, 0) / data.length) * 100) / 100
      : 0;

    await supabase
      .from('stories')
      .update({ avg_rating: avg })
      .eq('id', storyId);

    return { success: true, avg_rating: avg };
  }

  async getUserRating(userId: string, storyId: string) {
    const { data } = await supabase
      .from('story_ratings')
      .select('rating')
      .eq('user_id', userId)
      .eq('story_id', storyId)
      .maybeSingle();
    return { rating: data?.rating || null };
  }
}
