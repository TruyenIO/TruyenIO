import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';

export class ShopService {
  async listBorders() {
    const { data, error } = await supabase
      .from('avatar_borders')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async buyBorder(userId: string, borderId: string) {
    const { data: border } = await supabase
      .from('avatar_borders')
      .select('*')
      .eq('id', borderId)
      .eq('is_active', true)
      .single();

    if (!border) throw new NotFoundError('Border', borderId);

    const { data: existing } = await supabase
      .from('user_avatar_borders')
      .select('border_id')
      .eq('user_id', userId)
      .eq('border_id', borderId)
      .maybeSingle();

    if (existing) throw new ConflictError('Already owned');

    const currencyField = border.currency === 'gold' ? 'gold_xu' : 'silver_xu';

    const { data: wallet } = await supabase
      .from('user_wallets')
      .select(currencyField)
      .eq('user_id', userId)
      .single();

    if (!wallet) throw new NotFoundError('Wallet');

    const balance = (wallet as Record<string, number>)[currencyField] ?? 0;
    if (balance < border.price) throw new ConflictError('Not enough Xu');

    await supabase.from('user_wallets')
      .update({ [currencyField]: balance - border.price })
      .eq('user_id', userId);

    await supabase.from('user_avatar_borders').insert({
      user_id: userId,
      border_id: borderId,
    });

    await supabase.from('transactions').insert({
      user_id: userId,
      type: 'purchase',
      amount: border.price,
      currency: border.currency,
      reference_id: borderId,
      description: `Mua ${border.name}`,
    });

    return { success: true };
  }

  async equipBorder(userId: string, borderId: string) {
    await supabase.from('user_avatar_borders')
      .update({ is_equipped: false })
      .eq('user_id', userId);

    await supabase.from('user_avatar_borders')
      .update({ is_equipped: true })
      .eq('user_id', userId)
      .eq('border_id', borderId);

    return { success: true };
  }

  async listPackages() {
    const { data: configRow } = await supabase
      .from('system_config')
      .select('value')
      .eq('key', 'xu_prices')
      .single();

    const prices = (configRow?.value || []) as { gold: number; price: number }[];
    return prices.map((pkg, index) => ({
      id: String(index),
      gold: pkg.gold,
      price: pkg.price,
      label: pkg.gold >= 10000 ? 'Gói Cao Cấp' : pkg.gold >= 5000 ? 'Gói Phổ Biến' : 'Gói Cơ Bản',
      popular: pkg.gold === 5000,
    }));
  }

  async getUserBorders(userId: string) {
    const { data, error } = await supabase
      .from('user_avatar_borders')
      .select('*, border:avatar_borders(*)')
      .eq('user_id', userId);

    if (error) throw error;
    return data || [];
  }
}
