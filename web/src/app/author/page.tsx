'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';
import { api } from '@/lib/api-client';
import { TxtUploadZone } from '@/components/upload/txt-upload-zone';
import { UploadPreview } from '@/components/upload/upload-preview';
import { useBatchUpload } from '@/hooks/use-upload';

export default function AuthorPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<'create' | 'write' | 'upload'>('create');
  const [storyForm, setStoryForm] = useState({ title: '', description: '', is_mature: false });
  const [chapterForm, setChapterForm] = useState({ slug: '', chapter_number: 1, title: '', content: '' });
  const [loading, setLoading] = useState(false);

  const createStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ data: { slug: string } }>('/api/v1/stories', storyForm);
      toast('Tạo truyện thành công!', 'success');
      setChapterForm(prev => ({ ...prev, slug: res.data.slug }));
      setTab('write');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Tạo thất bại', 'error');
    } finally {
      setLoading(false);
    }
  };

  const createChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/api/v1/stories/${chapterForm.slug}/chapters`, {
        chapter_number: chapterForm.chapter_number,
        title: chapterForm.title,
        content: chapterForm.content,
      });
      toast('Đăng chương thành công!', 'success');
      setChapterForm(prev => ({ ...prev, chapter_number: prev.chapter_number + 1, title: '', content: '' }));
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Đăng thất bại', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[800px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Viết truyện</h1>

      <div className="flex gap-0 mb-6 border-b border-border">
        {(['create', 'write', 'upload'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-xs font-medium cursor-pointer bg-none border-b-2 transition-colors ${
              tab === t ? 'text-accent border-accent' : 'text-text-secondary border-transparent hover:text-accent'
            }`}
          >
            {t === 'create' ? 'Tạo truyện mới' : t === 'write' ? 'Viết chương' : 'Upload TXT'}
          </button>
        ))}
      </div>

      {tab === 'create' && (
        <form onSubmit={createStory} className="space-y-4 max-w-md">
          <Input
            label="Tên truyện"
            value={storyForm.title}
            onChange={e => setStoryForm(prev => ({ ...prev, title: e.target.value }))}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Mô tả</label>
            <textarea
              className="w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none transition-colors focus:border-accent font-sans resize-vertical h-24"
              value={storyForm.description}
              onChange={e => setStoryForm(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={storyForm.is_mature}
              onChange={e => setStoryForm(prev => ({ ...prev, is_mature: e.target.checked }))}
              className="accent-accent"
            />
            Nội dung người lớn (18+)
          </label>
          <Button type="submit" loading={loading}>Tạo truyện</Button>
        </form>
      )}

      {tab === 'write' && (
        <form onSubmit={createChapter} className="space-y-4 max-w-2xl">
          <Input
            label="Slug truyện (vd: de-vuong-thien-ha)"
            value={chapterForm.slug}
            onChange={e => setChapterForm(prev => ({ ...prev, slug: e.target.value }))}
            required
          />
          <div className="flex gap-4">
            <div className="w-32">
              <Input
                label="Số chương"
                type="number"
                value={chapterForm.chapter_number}
                onChange={e => setChapterForm(prev => ({ ...prev, chapter_number: parseInt(e.target.value, 10) || 1 }))}
                min={1}
              />
            </div>
            <div className="flex-1">
              <Input
                label="Tiêu đề chương (không bắt buộc)"
                value={chapterForm.title}
                onChange={e => setChapterForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Nội dung</label>
            <textarea
              className="w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none transition-colors focus:border-accent font-sans resize-vertical min-h-[300px] leading-relaxed"
              value={chapterForm.content}
              onChange={e => setChapterForm(prev => ({ ...prev, content: e.target.value }))}
              required
            />
          </div>
          <Button type="submit" loading={loading}>
            Đăng chương {chapterForm.chapter_number}
          </Button>
        </form>
      )}

      {tab === 'upload' && (
        <UploadSection slug={chapterForm.slug} onSlugChange={(slug) => setChapterForm(prev => ({ ...prev, slug }))} />
      )}
    </div>
  );
}

function UploadSection({ slug, onSlugChange }: { slug: string; onSlugChange: (slug: string) => void }) {
  const { toast } = useToast();
  const [fileContent, setFileContent] = useState<string | null>(null);
  const batchUpload = useBatchUpload();

  const handleUpload = async () => {
    if (!slug || !fileContent) return;
    try {
      await batchUpload.mutateAsync({ story_slug: slug, content: fileContent });
      toast('Upload thành công!', 'success');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Upload thất bại', 'error');
      throw err;
    }
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <Input
        label="Slug truyện (vd: de-vuong-thien-ha)"
        value={slug}
        onChange={e => onSlugChange(e.target.value)}
        required
      />
      <TxtUploadZone onFileParsed={(_name, content) => setFileContent(content)} />
      {fileContent && (
        <UploadPreview
          content={fileContent}
          onUpload={handleUpload}
          onRemove={() => setFileContent(null)}
        />
      )}
    </div>
  );
}
