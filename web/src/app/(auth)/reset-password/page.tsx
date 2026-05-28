'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useResetPassword } from '@/hooks/use-users';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const reset = useResetPassword();
  const { toast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast('Mật khẩu xác nhận không khớp', 'error');
      return;
    }
    try {
      await reset.mutateAsync({ token, new_password: newPassword });
      toast('Đặt lại mật khẩu thành công', 'success');
      router.push('/login');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Đặt lại mật khẩu thất bại', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Đặt lại mật khẩu</h1>
      <Input label="Mật khẩu mới" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
      <Input label="Xác nhận mật khẩu" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} />
      <Button type="submit" className="w-full" loading={reset.isPending}>
        Đặt lại mật khẩu
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-center text-text-tertiary py-8">Đang tải...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
