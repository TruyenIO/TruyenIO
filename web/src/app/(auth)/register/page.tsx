'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegister } from '@/hooks/use-auth';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';

export default function RegisterPage() {
  const router = useRouter();
  const register = useRegister();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', username: '', password: '', display_name: '' });
  const [error, setError] = useState('');

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register.mutateAsync(form);
      toast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
      router.push('/login');
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : 'Đăng ký thất bại');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center mb-6">Đăng ký</h1>
      {error && <p className="text-xs text-red-500 text-center">{error}</p>}
      <Input label="Email" type="email" value={form.email} onChange={update('email')} required />
      <Input label="Tên đăng nhập" value={form.username} onChange={update('username')} required minLength={3} />
      <Input label="Tên hiển thị" value={form.display_name} onChange={update('display_name')} />
      <Input label="Mật khẩu" type="password" value={form.password} onChange={update('password')} required minLength={6} />
      <Button type="submit" className="w-full" loading={register.isPending}>
        Đăng ký
      </Button>
      <p className="text-xs text-center text-text-tertiary mt-4">
        Đã có tài khoản? <Link href="/login" className="text-accent no-underline hover:underline">Đăng nhập</Link>
      </p>
    </form>
  );
}
