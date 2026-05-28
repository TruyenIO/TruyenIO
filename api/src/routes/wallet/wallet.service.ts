import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';

export class WalletService {
  async getWallet(userId: string) {
    const { data: wallet } = await supabase
      .from('user_wallets')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!wallet) {
      const { data: newWallet } = await supabase
        .from('user_wallets')
        .insert({ user_id: userId })
        .select()
        .single();
      return newWallet;
    }
    return wallet;
  }

  async getTransactions(userId: string, page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    const { data, error, count } = await supabase
      .from('transactions')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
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

  async exchangeSilverToGold(userId: string) {
    const wallet = await this.getWallet(userId);

    const { data: config } = await supabase
      .from('system_config')
      .select('value')
      .eq('key', 'exchange_rate')
      .single();

    const rate = config?.value as { silver_to_gold: number; max_daily: number } | null;
    const silverToGold = rate?.silver_to_gold || 100;
    const maxDaily = rate?.max_daily || 5;

    if (wallet.silver_xu < silverToGold) {
      throw new ConflictError('Not enough Silver Xu');
    }

    const today = new Date().toISOString().slice(0, 10);
    const { data: daily } = await supabase
      .from('daily_exchanges')
      .select('count')
      .eq('user_id', userId)
      .eq('exchange_date', today)
      .maybeSingle();

    if (daily && daily.count >= maxDaily) {
      throw new ConflictError('Daily exchange limit reached');
    }

    const { error } = await supabase.rpc('exchange_silver_to_gold', {
      p_user_id: userId,
      p_silver_amount: silverToGold,
    });

    if (error) {
      // Fallback: manual update if RPC doesn't exist
      await supabase.from('user_wallets')
        .update({ silver_xu: wallet.silver_xu - silverToGold, gold_xu: wallet.gold_xu + 1 })
        .eq('user_id', userId);

      await supabase.from('transactions').insert([
        { user_id: userId, type: 'exchange', amount: -silverToGold, currency: 'silver', description: `Exchange ${silverToGold} Silver → 1 Gold` },
        { user_id: userId, type: 'exchange', amount: 1, currency: 'gold', description: `Exchange ${silverToGold} Silver → 1 Gold` },
      ]);

      if (daily) {
        await supabase.from('daily_exchanges').update({ count: daily.count + 1 }).eq('user_id', userId).eq('exchange_date', today);
      } else {
        await supabase.from('daily_exchanges').insert({ user_id: userId, exchange_date: today, count: 1 });
      }
    }

    return this.getWallet(userId);
  }
}
