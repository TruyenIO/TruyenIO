import { supabase } from '../../db/supabase.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { NotFoundError, ConflictError, UnauthorizedError, ValidationError } from '../../utils/errors.js';
import { sendEmail, buildVerificationEmail } from '../../utils/email.js';
import type { RegisterInput, LoginInput } from './auth.schema.js';

export class AuthService {
  async register(input: RegisterInput) {
    const { email, username, password, display_name } = input;

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .maybeSingle();

    if (existing) throw new ConflictError('Email or username already exists');

    const password_hash = await hashPassword(password);

    const { data: user, error } = await supabase
      .from('users')
      .insert({ email, username, password_hash, display_name: display_name || username })
      .select('id, email, username, display_name, avatar_url, role, created_at')
      .single();

    if (error) throw error;

    const verifyToken = crypto.randomUUID();
    await supabase.from('password_resets').insert({
      user_id: user.id,
      token: verifyToken,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyLink = `${appUrl}/verify-email?token=${verifyToken}`;
    await sendEmail({
      to: email,
      subject: 'Xác thực email Truyện IO',
      html: buildVerificationEmail(verifyLink),
    });

    return user;
  }

  async verifyEmail(token: string) {
    const { data: reset } = await supabase
      .from('password_resets')
      .select('id, user_id, expires_at')
      .eq('token', token)
      .single();

    if (!reset) throw new ValidationError([{ field: 'token', message: 'Token không hợp lệ' }]);
    if (new Date(reset.expires_at) < new Date()) {
      throw new ValidationError([{ field: 'token', message: 'Token đã hết hạn' }]);
    }

    await supabase.from('users').update({ email_verified: true }).eq('id', reset.user_id);
    await supabase.from('password_resets').update({ used: true }).eq('id', reset.id);

    return { success: true };
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const accessToken = signAccessToken({
      userId: user.id, role: user.role, permissions: [],
    });
    const refreshToken = signRefreshToken(user.id);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await supabase.from('user_sessions').insert({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: expiresAt.toISOString(),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id, email: user.email, username: user.username,
        display_name: user.display_name, avatar_url: user.avatar_url,
        role: user.role, created_at: user.created_at,
      },
    };
  }

  async refresh(token: string) {
    let payload: { userId: string };
    try { payload = verifyRefreshToken(token); }
    catch { throw new UnauthorizedError('Invalid refresh token'); }

    const { data: session } = await supabase
      .from('user_sessions')
      .select('id, user_id')
      .eq('refresh_token', token)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (!session) throw new UnauthorizedError('Session expired');

    const { data: user } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', session.user_id)
      .single();

    if (!user) throw new NotFoundError('User');

    await supabase.from('user_sessions').delete().eq('id', session.id);

    const accessToken = signAccessToken({
      userId: user.id, role: user.role, permissions: [],
    });
    const refreshToken = signRefreshToken(user.id);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await supabase.from('user_sessions').insert({
      user_id: user.id,
      refresh_token: refreshToken,
      expires_at: expiresAt.toISOString(),
    });

    return { accessToken, refreshToken };
  }

  async logout(refreshToken: string) {
    await supabase.from('user_sessions').delete().eq('refresh_token', refreshToken);
  }
}
