import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';

export class EventService {
  async listActive() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('is_active', true)
      .lte('start_date', now)
      .gte('end_date', now)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async claimReward(userId: string, eventId: string) {
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    if (eventError || !event) throw new NotFoundError('Event', eventId);

    const now = new Date().toISOString();
    if (event.start_date > now || event.end_date < now) {
      throw new ConflictError('Event is not active');
    }

    const { data: existing } = await supabase
      .from('user_events')
      .select('id')
      .eq('user_id', userId)
      .eq('event_id', eventId)
      .maybeSingle();

    if (existing) throw new ConflictError('Reward already claimed');

    const rewards = event.rewards as Record<string, unknown>;
    const silverXu = (rewards.silver_xu as number) || 0;

    const { data: userEvent, error: insertError } = await supabase
      .from('user_events')
      .insert({ user_id: userId, event_id: eventId, data: { reward_claimed: true } })
      .select()
      .single();

    if (insertError) throw insertError;

    if (silverXu > 0) {
      const { data: wallet } = await supabase
        .from('user_wallets')
        .select('silver_xu')
        .eq('user_id', userId)
        .maybeSingle();

      if (wallet) {
        await supabase
          .from('user_wallets')
          .update({ silver_xu: (wallet.silver_xu || 0) + silverXu })
          .eq('user_id', userId);
      } else {
        await supabase
          .from('user_wallets')
          .insert({ user_id: userId, silver_xu: silverXu });
      }

      await supabase.from('transactions').insert({
        user_id: userId,
        type: 'reward',
        amount: silverXu,
        currency: 'silver',
        description: `Sự kiện: ${event.title}`,
      });
    }

    return { ...userEvent, reward: { silver_xu: silverXu } };
  }

  async create(input: { title: string; description?: string; type?: string; start_date: string; end_date: string; rewards?: Record<string, unknown> }) {
    const { data, error } = await supabase
      .from('events')
      .insert({
        title: input.title,
        description: input.description || '',
        type: input.type || 'event',
        start_date: input.start_date,
        end_date: input.end_date,
        rewards: input.rewards || {},
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id: string, input: Partial<{ title: string; description: string; type: string; start_date: string; end_date: string; rewards: Record<string, unknown>; is_active: boolean }>) {
    const { data, error } = await supabase
      .from('events')
      .update(input)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteEvent(id: string) {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
    return { success: true };
  }

  async listAll(page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const { data, error, count } = await supabase
      .from('events')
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
