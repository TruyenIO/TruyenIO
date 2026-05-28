import { supabase } from '../../db/supabase.js';

export class PushService {
  async subscribe(userId: string, subscription: { endpoint: string; p256dh: string; auth: string }) {
    const { data, error } = await supabase
      .from('push_subscriptions')
      .upsert(
        {
          user_id: userId,
          endpoint: subscription.endpoint,
          p256dh_key: subscription.p256dh,
          auth_key: subscription.auth,
        },
        { onConflict: 'endpoint,user_id' },
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async unsubscribe(userId: string, endpoint: string) {
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId)
      .eq('endpoint', endpoint);
    if (error) throw error;
    return { success: true };
  }

  async listSubscriptions(userId: string) {
    const { data, error } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data || [];
  }
}
