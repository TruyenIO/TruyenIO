import { supabase } from '../../db/supabase.js';

export class GamificationService {
  async checkIn(userId: string) {
    const today = new Date().toISOString().slice(0, 10);

    const { data: existing } = await supabase
      .from('user_daily_checkins')
      .select('*')
      .eq('user_id', userId)
      .eq('checkin_date', today)
      .maybeSingle();

    if (existing) {
      return { checked_in: true, streak: existing.streak, reward: 0, already_checked: true };
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const { data: yesterdayCheckin } = await supabase
      .from('user_daily_checkins')
      .select('streak')
      .eq('user_id', userId)
      .eq('checkin_date', yesterday)
      .maybeSingle();

    const streak = yesterdayCheckin ? yesterdayCheckin.streak + 1 : 0;
    const baseReward = 10;
    const streakBonus = streak * 5;
    const totalReward = baseReward + streakBonus;

    await supabase.from('user_daily_checkins').insert({
      user_id: userId,
      checkin_date: today,
      streak,
      reward_claimed: true,
    });

    const { data: wallet } = await supabase
      .from('user_wallets')
      .select('silver_xu')
      .eq('user_id', userId)
      .single();

    if (wallet) {
      await supabase
        .from('user_wallets')
        .update({ silver_xu: wallet.silver_xu + totalReward })
        .eq('user_id', userId);
    } else {
      await supabase
        .from('user_wallets')
        .insert({ user_id: userId, silver_xu: totalReward });
    }

    await supabase.from('transactions').insert({
      user_id: userId,
      type: 'reward',
      amount: totalReward,
      currency: 'silver',
      description: `Check-in day ${streak + 1}: +${baseReward} Xu${streakBonus > 0 ? ` (streak +${streakBonus})` : ''}`,
    });

    return { checked_in: true, streak, reward: totalReward };
  }

  async getCheckinStatus(userId: string) {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    const { data: todayCheckin } = await supabase
      .from('user_daily_checkins')
      .select('*')
      .eq('user_id', userId)
      .eq('checkin_date', today)
      .maybeSingle();

    if (todayCheckin) {
      return { checked_in: true, streak: todayCheckin.streak, checkin_date: today };
    }

    const { data: yesterdayCheckin } = await supabase
      .from('user_daily_checkins')
      .select('streak')
      .eq('user_id', userId)
      .eq('checkin_date', yesterday)
      .maybeSingle();

    return {
      checked_in: false,
      streak: yesterdayCheckin ? yesterdayCheckin.streak : 0,
      checkin_date: null,
    };
  }

  async getAchievements(userId: string) {
    const { data } = await supabase
      .from('user_achievements')
      .select('*')
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });

    return { data: data || [] };
  }

  async awardAchievement(userId: string, key: string, name: string) {
    const { data: existing } = await supabase
      .from('user_achievements')
      .select('id')
      .eq('user_id', userId)
      .eq('achievement_key', key)
      .maybeSingle();

    if (existing) return { achievement_key: key, name, already_earned: true };

    await supabase.from('user_achievements').insert({
      user_id: userId,
      achievement_key: key,
      name,
    });

    const rewardAmount = 50;
    const { data: wallet } = await supabase
      .from('user_wallets')
      .select('silver_xu')
      .eq('user_id', userId)
      .single();

    if (wallet) {
      await supabase
        .from('user_wallets')
        .update({ silver_xu: wallet.silver_xu + rewardAmount })
        .eq('user_id', userId);
    }

    await supabase.from('transactions').insert({
      user_id: userId,
      type: 'reward',
      amount: rewardAmount,
      currency: 'silver',
      description: `Achievement unlocked: ${name}`,
    });

    return { achievement_key: key, name, reward: rewardAmount };
  }
}
