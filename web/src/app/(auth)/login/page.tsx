'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/use-auth';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login.mutateAsync({ email, password });
      toast('Đăng nhập thành công', 'success');
      router.push('/');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Đăng nhập thất bại', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Đăng nhập</h1>
      <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <Input label="Mật khẩu" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
      <Button type="submit" className="w-full" loading={login.isPending}>
        Đăng nhập
      </Button>
      <p className="text-xs text-center text-text-tertiary mt-4">
        Chưa có tài khoản? <Link href="/register" className="text-accent no-underline hover:underline">Đăng ký</Link>
      </p>
    </form>
  );
}
