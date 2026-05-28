import { supabase } from '../../db/supabase.js';

export class RankingService {
  async getTopRated(limit = 20) {
    const { data, error } = await supabase
      .from('stories')
      .select('id, title, slug, author_name, avg_rating, view_count, genres:story_genres(genre:genres(name))')
      .eq('status', 'published')
      .not('avg_rating', 'is', null)
      .order('avg_rating', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  }

  async getMostViewed(limit = 20) {
    const { data, error } = await supabase
      .from('stories')
      .select('id, title, slug, author_name, avg_rating, view_count, genres:story_genres(genre:genres(name))')
      .eq('status', 'published')
      .order('view_count', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  }

  async getMostFollowed(limit = 20) {
    const { data, error } = await supabase
      .from('stories')
      .select('id, title, slug, author_name, avg_rating, follow_count, genres:story_genres(genre:genres(name))')
      .eq('status', 'published')
      .order('follow_count', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  }
}
