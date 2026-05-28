import crypto from 'crypto';
import { supabase } from '../../db/supabase.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { config } from '../../config/index.js';

export class PaymentService {
  async createTopup(userId: string, packageId: string) {
    const { data: configRow } = await supabase
      .from('system_config')
      .select('value')
      .eq('key', 'xu_prices')
      .single();

    const prices = (configRow?.value || []) as { gold: number; price: number }[];
    const pkg = prices[parseInt(packageId, 10)];

    if (!pkg) throw new NotFoundError('Package', packageId);

    const txnRef = `TX${Date.now()}${crypto.randomInt(1000, 9999)}`;

    const { error } = await supabase.from('vnpay_transactions').insert({
      user_id: userId,
      amount: pkg.price,
      xu_amount: pkg.gold,
      txn_ref: txnRef,
      status: 'pending',
    });

    if (error) throw error;

    const vnpayUrl = this.buildVnpayUrl(txnRef, pkg.price, 'topup');

    return { vnpay_url: vnpayUrl, txn_ref: txnRef };
  }

  async handleCallback(params: Record<string, string>) {
    const txnRef = params.vnp_TxnRef;
    const responseCode = params.vnp_ResponseCode;
    const secureHash = params.vnp_SecureHash;

    const signData = Object.entries(params)
      .filter(([key]) => key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${key}=${encodeURIComponent(val)}`)
      .join('&');

    const hash = crypto.createHmac('sha512', config.vnpay?.hashSecret || '').update(signData).digest('hex');

    if (hash !== secureHash) {
      return { code: '97', message: 'Invalid signature' };
    }

    if (responseCode !== '00') {
      await supabase.from('vnpay_transactions').update({ status: 'failed' }).eq('txn_ref', txnRef);
      return { code: responseCode, message: 'Payment failed' };
    }

    const { data: txn } = await supabase
      .from('vnpay_transactions')
      .select('*')
      .eq('txn_ref', txnRef)
      .eq('status', 'pending')
      .single();

    if (!txn) return { code: '01', message: 'Transaction not found or already processed' };

    await supabase.from('vnpay_transactions').update({ status: 'success' }).eq('txn_ref', txnRef);

    const { data: wallet } = await supabase
      .from('user_wallets')
      .select('gold_xu')
      .eq('user_id', txn.user_id)
      .maybeSingle();

    if (wallet) {
      await supabase.from('user_wallets')
        .update({ gold_xu: wallet.gold_xu + txn.xu_amount, total_spent: supabase.rpc('coalesce', { gold_xu: 0 }) })
        .eq('user_id', txn.user_id);
    } else {
      await supabase.from('user_wallets').insert({ user_id: txn.user_id, gold_xu: txn.xu_amount });
    }

    await supabase.from('transactions').insert({
      user_id: txn.user_id,
      type: 'topup',
      amount: txn.xu_amount,
      currency: 'gold',
      reference_id: txnRef,
      description: `Nạp ${txn.xu_amount} Gold Xu`,
    });

    return { code: '00', message: 'Success' };
  }

  async checkTransaction(txnRef: string) {
    const { data: txn } = await supabase
      .from('vnpay_transactions')
      .select('*')
      .eq('txn_ref', txnRef)
      .single();

    if (!txn) throw new NotFoundError('Transaction', txnRef);
    return txn;
  }

  async purchaseChapter(userId: string, chapterId: string) {
    const { data: existing } = await supabase
      .from('chapter_purchases')
      .select('chapter_id')
      .eq('user_id', userId)
      .eq('chapter_id', chapterId)
      .maybeSingle();

    if (existing) throw new ConflictError('Already purchased');

    const { data: chapter } = await supabase
      .from('chapters')
      .select('id, price, story_id')
      .eq('id', chapterId)
      .single();

    if (!chapter) throw new NotFoundError('Chapter', chapterId);
    if (!chapter.price || chapter.price === 0) {
      return { message: 'Chapter is free' };
    }

    const { data: wallet } = await supabase
      .from('user_wallets')
      .select('gold_xu')
      .eq('user_id', userId)
      .single();

    if (!wallet || wallet.gold_xu < chapter.price) {
      throw new ConflictError('Not enough Gold Xu');
    }

    await supabase.from('user_wallets')
      .update({ gold_xu: wallet.gold_xu - chapter.price })
      .eq('user_id', userId);

    await supabase.from('chapter_purchases').insert({
      user_id: userId,
      chapter_id: chapterId,
      gold_xu: chapter.price,
    });

    await supabase.from('transactions').insert({
      user_id: userId,
      type: 'purchase',
      amount: chapter.price,
      currency: 'gold',
      reference_id: chapterId,
      description: `Mua chương ${chapter.price} Gold`,
    });

    return { success: true, gold_xu_spent: chapter.price };
  }

  private buildVnpayUrl(txnRef: string, amount: number, command: string): string {
    const vnpay = config.vnpay;
    if (!vnpay) return '';

    const params: Record<string, string> = {
      vnp_Version: '2.1.0',
      vnp_Command: command === 'topup' ? 'pay' : command,
      vnp_TmnCode: vnpay.tmnCode,
      vnp_Amount: String(amount * 100),
      vnp_CreateDate: new Date().toISOString().replace(/[-:]/g, '').slice(0, 14),
      vnp_CurrCode: 'VND',
      vnp_IpAddr: '127.0.0.1',
      vnp_Locale: 'vn',
      vnp_OrderInfo: `Nap xu ${txnRef}`,
      vnp_OrderType: 'other',
      vnp_ReturnUrl: vnpay.returnUrl,
      vnp_TxnRef: txnRef,
    };

    const signData = Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => `${key}=${encodeURIComponent(val)}`)
      .join('&');

    params.vnp_SecureHash = crypto.createHmac('sha512', vnpay.hashSecret).update(signData).digest('hex');

    return `${vnpay.url}?${new URLSearchParams(params).toString()}`;
  }
}
