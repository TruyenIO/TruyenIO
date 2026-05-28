'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Unhandled error:', error);
  }, [error]);

  return (
    <div className="max-w-[500px] mx-auto px-6 py-20 text-center">
      <span className="text-5xl block mb-4">⚠️</span>
      <h1 className="text-xl font-bold text-text mb-2">Đã xảy ra lỗi</h1>
      <p className="text-sm text-text-tertiary mb-6">
        Có lỗi không mong muốn xảy ra. Vui lòng thử lại.
      </p>
      <div className="flex gap-3 justify-center">
        <Button onClick={reset}>Thử lại</Button>
        <Button variant="outline" onClick={() => window.location.href = '/'}>Về trang chủ</Button>
      </div>
    </div>
  );
}
