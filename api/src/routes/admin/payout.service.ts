import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';

export class PayoutAdminService {
  async listRequests(page = 1, perPage = 20, status?: string) {
    const from = (page - 1) * perPage;
    let query = supabase
      .from('payout_requests')
      .select('*, author:author_id(id, email, display_name)', { count: 'exact' });

    if (status) query = query.eq('status', status);
    query = query.order('created_at', { ascending: false }).range(from, from + perPage - 1);

    const { data, error, count } = await query;
    if (error) throw error;
    return { data: data || [], total: count || 0, page, per_page: perPage };
  }

  async approve(id: string) {
    const { data: request } = await supabase
      .from('payout_requests')
      .select('*')
      .eq('id', id)
      .single();
    if (!request) throw new NotFoundError('PayoutRequest', id);
    if (request.status !== 'pending') throw new Error('Request already processed');

    await supabase
      .from('payout_requests')
      .update({ status: 'approved' })
      .eq('id', id);
    return { success: true };
  }

  async complete(id: string) {
    const { data: request } = await supabase
      .from('payout_requests')
      .select('*')
      .eq('id', id)
      .single();
    if (!request) throw new NotFoundError('PayoutRequest', id);

    await supabase
      .from('payout_requests')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', id);

    const { data: earnings } = await supabase
      .from('author_earnings')
      .select('total_paid, pending_balance')
      .eq('author_id', request.author_id)
      .maybeSingle();

    if (earnings) {
      await supabase
        .from('author_earnings')
        .update({
          total_paid: (earnings.total_paid || 0) + request.amount,
          pending_balance: Math.max(0, (earnings.pending_balance || 0) - request.amount),
        })
        .eq('author_id', request.author_id);
    }

    return { success: true };
  }

  async reject(id: string, reason?: string) {
    const { data: request } = await supabase
      .from('payout_requests')
      .select('*')
      .eq('id', id)
      .single();
    if (!request) throw new NotFoundError('PayoutRequest', id);

    await supabase
      .from('payout_requests')
      .update({ status: 'rejected', admin_note: reason || null })
      .eq('id', id);

    const { data: earnings } = await supabase
      .from('author_earnings')
      .select('pending_balance')
      .eq('author_id', request.author_id)
      .maybeSingle();

    if (earnings) {
      await supabase
        .from('author_earnings')
        .update({
          pending_balance: Math.max(0, (earnings.pending_balance || 0) - request.amount),
        })
        .eq('author_id', request.author_id);
    }

    return { success: true };
  }

  async generateVietQR(payoutRequestId: string) {
    const { data: request } = await supabase
      .from('payout_requests')
      .select('*, author:author_id(id, email, display_name)')
      .eq('id', payoutRequestId)
      .single();
    if (!request) throw new NotFoundError('PayoutRequest', payoutRequestId);

    const { data: bank } = await supabase
      .from('user_bank_accounts')
      .select('*')
      .eq('user_id', request.author_id)
      .single();

    if (!bank) throw new NotFoundError('BankAccount', request.author_id);

    const bankCode = bank.bank_name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const note = `TT${request.id.slice(0, 8).toUpperCase()}`;
    const qrUrl = `https://img.vietqr.io/image/${bankCode}-${bank.account_number}-compact.png?amount=${request.amount}&addInfo=${encodeURIComponent(note)}&accountName=${encodeURIComponent(bank.account_holder)}`;

    return {
      qr_url: qrUrl,
      bank_name: bank.bank_name,
      account_number: bank.account_number,
      account_holder: bank.account_holder,
      amount: request.amount,
      note,
    };
  }
}
