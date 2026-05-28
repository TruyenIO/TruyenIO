'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Token xác thực không hợp lệ.');
      return;
    }

    api.post('/api/v1/auth/verify-email', { token })
      .then(() => {
        setStatus('success');
        setMessage('Xác thực email thành công!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Xác thực thất bại');
      });
  }, [token]);

  return (
    <div className="max-w-[400px] mx-auto px-6 py-20 text-center">
      {status === 'loading' && (
        <div className="space-y-4 animate-pulse">
          <Skeleton className="size-16 rounded-full mx-auto" />
          <Skeleton className="h-6 w-48 mx-auto" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>
      )}

      {status === 'success' && (
        <>
          <div className="size-16 rounded-full bg-[#16a34a]/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-[#16a34a]">✓</span>
          </div>
          <h1 className="text-xl font-bold mb-2">Xác thực thành công</h1>
          <p className="text-sm text-text-tertiary mb-6">{message}</p>
          <Button onClick={() => router.push('/login')}>Đăng nhập</Button>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="size-16 rounded-full bg-[#dc2626]/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-[#dc2626]">✕</span>
          </div>
          <h1 className="text-xl font-bold mb-2">Xác thực thất bại</h1>
          <p className="text-sm text-text-tertiary mb-6">{message}</p>
          <Button variant="outline" onClick={() => router.push('/')}>Về trang chủ</Button>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="max-w-[400px] mx-auto px-6 py-20 text-center animate-pulse">
        <Skeleton className="size-16 rounded-full mx-auto" />
        <Skeleton className="h-6 w-48 mx-auto mt-4" />
        <Skeleton className="h-4 w-64 mx-auto mt-2" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
