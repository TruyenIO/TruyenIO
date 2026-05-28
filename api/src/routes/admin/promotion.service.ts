import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class PromotionService {
  async listActive() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('story_promotions')
      .select('*, story:story_id(title, slug)')
      .gte('end_date', now)
      .order('tier', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async create(input: { story_id: string; tier: string; price: number; start_date?: string; end_date: string }) {
    const { data, error } = await supabase
      .from('story_promotions')
      .insert({
        story_id: input.story_id,
        tier: input.tier,
        price: input.price,
        start_date: input.start_date || new Date().toISOString(),
        end_date: input.end_date,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(id: string) {
    const { error } = await supabase
      .from('story_promotions')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { success: true };
  }
}
