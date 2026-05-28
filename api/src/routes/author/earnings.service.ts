import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';

export class EarningsService {
  async getEarnings(authorId: string) {
    const { data, error } = await supabase
      .from('author_earnings')
      .select('*')
      .eq('author_id', authorId)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return { author_id: authorId, total_earned: 0, total_paid: 0, pending_balance: 0 };
    }
    return data;
  }

  async getBankAccount(userId: string) {
    const { data, error } = await supabase
      .from('user_bank_accounts')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  async updateBankAccount(userId: string, input: { account_number: string; account_holder: string; bank_name: string; bank_branch?: string }) {
    const { data, error } = await supabase
      .from('user_bank_accounts')
      .upsert({ user_id: userId, ...input, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async createPayoutRequest(authorId: string, amount: number) {
    if (amount < 200000) throw new ConflictError('Minimum payout amount is 200,000đ');

    const { data: earnings } = await supabase
      .from('author_earnings')
      .select('pending_balance, total_earned, total_paid')
      .eq('author_id', authorId)
      .maybeSingle();

    const available = earnings ? (earnings.total_earned - earnings.total_paid) : 0;
    if (amount > available) throw new ConflictError('Insufficient balance');

    const { data, error } = await supabase
      .from('payout_requests')
      .insert({ author_id: authorId, amount })
      .select()
      .single();
    if (error) throw error;

    if (earnings) {
      await supabase
        .from('author_earnings')
        .update({ pending_balance: (earnings.pending_balance || 0) + amount })
        .eq('author_id', authorId);
    }

    return data;
  }

  async listPayoutRequests(authorId: string, page = 1, perPage = 20) {
    const from = (page - 1) * perPage;
    const { data, error, count } = await supabase
      .from('payout_requests')
      .select('*', { count: 'exact' })
      .eq('author_id', authorId)
      .order('created_at', { ascending: false })
      .range(from, from + perPage - 1);
    if (error) throw error;
    return { data: data || [], total: count || 0, page, per_page: perPage };
  }
}
