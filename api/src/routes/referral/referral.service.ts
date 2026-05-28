import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';

export class ReferralService {
  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async createReferral(userId: string) {
    const { data: existing } = await supabase
      .from('referrals')
      .select('code')
      .eq('referrer_id', userId)
      .is('referee_id', null)
      .maybeSingle();

    if (existing) return existing;

    let code = this.generateCode();
    let attempts = 0;
    while (attempts < 10) {
      const { data: dup } = await supabase
        .from('referrals')
        .select('id')
        .eq('code', code)
        .maybeSingle();
      if (!dup) break;
      code = this.generateCode();
      attempts++;
    }

    const { data, error } = await supabase
      .from('referrals')
      .insert({ referrer_id: userId, code })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async claimReferral(newUserId: string, code: string) {
    const { data: referral } = await supabase
      .from('referrals')
      .select('*')
      .eq('code', code)
      .single();

    if (!referral) throw new NotFoundError('Referral code', code);
    if (referral.referrer_id === newUserId) throw new ConflictError('Cannot use your own referral code');
    if (referral.status === 'completed') throw new ConflictError('Referral code already used');

    const { data: claimed } = await supabase
      .from('referrals')
      .select('id')
      .eq('code', code)
      .eq('referee_id', newUserId)
      .maybeSingle();

    if (claimed) throw new ConflictError('You already used a referral code');

    const { error: updateError } = await supabase
      .from('referrals')
      .update({ referee_id: newUserId, status: 'completed', reward_amount: 700 })
      .eq('id', referral.id);

    if (updateError) throw updateError;

    const { data: referrerWallet } = await supabase
      .from('user_wallets')
      .select('silver_xu')
      .eq('user_id', referral.referrer_id)
      .maybeSingle();

    if (referrerWallet) {
      await supabase.from('user_wallets').update({
        silver_xu: (referrerWallet.silver_xu || 0) + 500,
      }).eq('user_id', referral.referrer_id);
    } else {
      await supabase.from('user_wallets').insert({
        user_id: referral.referrer_id, silver_xu: 500,
      });
    }

    await supabase.from('transactions').insert({
      user_id: referral.referrer_id,
      type: 'referral',
      amount: 500,
      currency: 'silver',
      description: 'Thưởng giới thiệu bạn bè',
    });

    const { data: refereeWallet } = await supabase
      .from('user_wallets')
      .select('silver_xu')
      .eq('user_id', newUserId)
      .maybeSingle();

    if (refereeWallet) {
      await supabase.from('user_wallets').update({
        silver_xu: (refereeWallet.silver_xu || 0) + 200,
      }).eq('user_id', newUserId);
    } else {
      await supabase.from('user_wallets').insert({
        user_id: newUserId, silver_xu: 200,
      });
    }

    await supabase.from('transactions').insert({
      user_id: newUserId,
      type: 'referral',
      amount: 200,
      currency: 'silver',
      description: 'Thưởng nhập mã giới thiệu',
    });

    return { success: true, referrer_reward: 500, referee_reward: 200 };
  }

  async getReferralInfo(userId: string) {
    const { data: referral } = await supabase
      .from('referrals')
      .select('*')
      .eq('referrer_id', userId)
      .is('referee_id', null)
      .maybeSingle();

    const { count: totalReferrals } = await supabase
      .from('referrals')
      .select('*', { count: 'exact', head: true })
      .eq('referrer_id', userId)
      .eq('status', 'completed');

    const { data: rewards } = await supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', userId)
      .eq('type', 'referral')
      .eq('currency', 'silver');

    const totalReward = rewards?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

    return {
      code: referral?.code || null,
      total_referrals: totalReferrals || 0,
      total_reward: totalReward,
    };
  }
}
