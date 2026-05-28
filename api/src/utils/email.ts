import { config } from '../config/index.js';

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.EMAIL_FROM || 'noreply@truyenio.com';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

async function sendViaResend(options: EmailOptions): Promise<boolean> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: options.to,
        subject: options.subject,
        html: options.html,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  if (!RESEND_API_KEY) {
    console.log(`[Email] Would send to ${options.to}: ${options.subject}`);
    return true;
  }

  const success = await sendViaResend(options);

  if (!success) {
    console.error(`[Email] Failed to send to ${options.to}: ${options.subject}`);
  }

  return success;
}

export function buildPasswordResetEmail(resetLink: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="color: #1a1a2e;">Đặt lại mật khẩu</h2>
      <p style="color: #555;">Bạn nhận được email này vì đã yêu cầu đặt lại mật khẩu cho tài khoản Truyện IO.</p>
      <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
        Đặt lại mật khẩu
      </a>
      <p style="color: #999; font-size: 12px;">Link có hiệu lực trong 1 giờ. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
    </div>
  `;
}

export function buildVerificationEmail(verifyLink: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="color: #1a1a2e;">Xác thực email</h2>
      <p style="color: #555;">Cảm ơn bạn đã đăng ký tài khoản Truyện IO. Vui lòng xác thực email để kích hoạt tài khoản.</p>
      <a href="${verifyLink}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
        Xác thực email
      </a>
      <p style="color: #999; font-size: 12px;">Link có hiệu lực trong 24 giờ.</p>
    </div>
  `;
}
