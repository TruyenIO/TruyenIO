'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';

export default function AdminBroadcastPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (data: { title: string; body: string }) =>
      api.post('/api/v1/admin/broadcast', data),
    onSuccess: () => {
      toast('Đã gửi thông báo thành công!', 'success');
      setTitle('');
      setBody('');
    },
    onError: (err: unknown) => {
      toast(err instanceof ApiError ? err.message : 'Gửi thất bại', 'error');
    },
  });

  return (
    <div className="max-w-[600px]">
      <h1 className="text-xl font-bold mb-6">Gửi thông báo</h1>
      <div className="bg-bg-card border border-border rounded-radius-lg p-6 space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-text mb-1">Tiêu đề</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent"
            placeholder="Tiêu đề thông báo"
          />
        </div>
        <div>
          <label htmlFor="body" className="block text-sm font-medium text-text mb-1">Nội dung</label>
          <textarea
            id="body"
            rows={5}
            value={body}
            onChange={e => setBody(e.target.value)}
            className="w-full px-3 py-2 bg-bg text-text border border-border rounded-radius text-sm outline-none focus:border-accent resize-none"
            placeholder="Nội dung thông báo..."
          />
        </div>
        <div className="flex justify-end">
          <Button
            onClick={() => mutation.mutate({ title, body })}
            loading={mutation.isPending}
            disabled={!title.trim() || !body.trim()}
          >
            Gửi thông báo
          </Button>
        </div>
      </div>
    </div>
  );
}
