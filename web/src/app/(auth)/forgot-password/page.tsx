'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForgotPassword } from '@/hooks/use-users';

export default function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await forgot.mutateAsync(email);
      setSent(true);
    } catch {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">Quên mật khẩu</h1>
        <p className="text-sm text-text-secondary">
          Kiểm tra email để đặt lại mật khẩu
        </p>
        <Link href="/login">
          <Button variant="outline">Quay lại đăng nhập</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Quên mật khẩu</h1>
      <p className="text-xs text-text-secondary text-center mb-4">
        Nhập email để nhận link đặt lại mật khẩu
      </p>
      <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <Button type="submit" className="w-full" loading={forgot.isPending}>
        Gửi yêu cầu
      </Button>
      <p className="text-xs text-center text-text-tertiary mt-4">
        <Link href="/login" className="text-accent no-underline hover:underline">Quay lại đăng nhập</Link>
      </p>
    </form>
  );
}
