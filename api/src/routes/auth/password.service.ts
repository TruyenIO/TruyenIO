import { supabase } from '../../db/supabase.js';
import { hashPassword } from '../../utils/password.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import { sendEmail, buildPasswordResetEmail } from '../../utils/email.js';
import { config } from '../../config/index.js';

export class PasswordService {
  async requestReset(email: string) {
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (!user) return { message: 'Kiểm tra email để đặt lại mật khẩu' };

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await supabase.from('password_resets').insert({
      user_id: user.id,
      token,
      expires_at: expiresAt.toISOString(),
    });

    const resetLink = `${appUrl}/reset-password?token=${token}`;
    await sendEmail({
      to: email,
      subject: 'Đặt lại mật khẩu Truyện IO',
      html: buildPasswordResetEmail(resetLink),
    });

    return { message: 'Kiểm tra email để đặt lại mật khẩu' };
  }

  async resetPassword(token: string, newPassword: string) {
    const { data: reset } = await supabase
      .from('password_resets')
      .select('id, user_id, expires_at, used')
      .eq('token', token)
      .single();

    if (!reset || reset.used) throw new ValidationError([{ field: 'token', message: 'Token không hợp lệ hoặc đã được sử dụng' }]);

    if (new Date(reset.expires_at) < new Date()) {
      throw new ValidationError([{ field: 'token', message: 'Token đã hết hạn' }]);
    }

    const password_hash = await hashPassword(newPassword);

    await supabase.from('users').update({ password_hash, updated_at: new Date().toISOString() }).eq('id', reset.user_id);
    await supabase.from('password_resets').update({ used: true }).eq('id', reset.id);

    return { success: true };
  }
}
