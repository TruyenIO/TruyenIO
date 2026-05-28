'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';

interface ParsedChapter {
  chapter_number: number;
  title: string;
  content: string;
  word_count: number;
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function parseTxtChapters(content: string): ParsedChapter[] {
  const chapterRegex = /^ch(ư|u)ơ?ng\s+(\d+)\s*(?::\s*(.*))?$/gim;
  const lines = content.split('\n');

  const chapterStarts: number[] = [];
  const chapterMatches: RegExpExecArray[] = [];
  let match: RegExpExecArray | null;

  for (let i = 0; i < lines.length; i++) {
    chapterRegex.lastIndex = 0;
    match = chapterRegex.exec(lines[i]);
    if (match) {
      chapterStarts.push(i);
      chapterMatches.push(match);
    }
  }

  if (chapterStarts.length === 0) {
    const text = content.trim();
    return [{
      chapter_number: 1,
      title: '',
      content: text,
      word_count: countWords(text),
    }];
  }

  const chapters: ParsedChapter[] = [];
  for (let i = 0; i < chapterStarts.length; i++) {
    const startIndex = chapterStarts[i] + 1;
    const endIndex = i + 1 < chapterStarts.length ? chapterStarts[i + 1] : lines.length;
    const chapterLines = lines.slice(startIndex, endIndex);
    const rawContent = chapterLines.join('\n').trim();
    const chapterNum = parseInt(chapterMatches[i][2], 10);
    const title = (chapterMatches[i][3] || '').trim();
    chapters.push({
      chapter_number: chapterNum,
      title,
      content: rawContent,
      word_count: countWords(rawContent),
    });
  }
  return chapters;
}

interface UploadPreviewProps {
  content: string;
  onUpload: () => Promise<void>;
  onRemove: (index: number) => void;
}

export function UploadPreview({ content, onUpload, onRemove }: UploadPreviewProps) {
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chapters: ParsedChapter[] = useMemo(() => {
    try {
      return parseTxtChapters(content);
    } catch {
      return [];
    }
  }, [content]);

  const handleUpload = async () => {
    setUploading(true);
    setError(null);
    try {
      await onUpload();
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload thất bại');
    } finally {
      setUploading(false);
    }
  };

  if (!content) return null;

  return (
    <div className="space-y-3">
      {done ? (
        <div className="flex flex-col items-center py-6 gap-3">
          <div className="size-12 rounded-full bg-[#16a34a]/10 flex items-center justify-center">
            <span className="text-xl text-[#16a34a]">✓</span>
          </div>
          <p className="text-sm font-semibold text-text">Upload thành công!</p>
          <p className="text-xs text-text-tertiary">Đã thêm {chapters.length} chương</p>
        </div>
      ) : (
        <>
          <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
            <div className="p-3 border-b border-border">
              <p className="text-sm font-medium text-text">
                Tìm thấy <span className="text-accent">{chapters.length}</span> chương
              </p>
            </div>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg text-text-secondary text-xs uppercase sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left w-20">Số chương</th>
                    <th className="px-3 py-2 text-left">Tiêu đề</th>
                    <th className="px-3 py-2 text-right w-20">Số từ</th>
                    <th className="px-3 py-2 text-center w-16">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {chapters.map((ch, i) => (
                    <tr key={i} className="hover:bg-bg/50">
                      <td className="px-3 py-2 text-text font-mono">{ch.chapter_number}</td>
                      <td className="px-3 py-2 text-text truncate max-w-[300px]">
                        {ch.title || <span className="text-text-tertiary italic">Không có tiêu đề</span>}
                      </td>
                      <td className="px-3 py-2 text-text-secondary text-right font-mono">
                        {ch.word_count.toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          className="text-xs text-[#dc2626] hover:text-[#b91c1c] transition-colors"
                          onClick={() => onRemove(i)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t border-border bg-bg flex items-center justify-between">
              <span className="text-xs text-text-tertiary">
                Tổng: {chapters.length} chương ·{' '}
                {chapters.reduce((sum, ch) => sum + ch.word_count, 0).toLocaleString()} từ
              </span>
            </div>
          </div>

          {uploading && (
            <div className="bg-accent-light rounded-radius-lg p-3">
              <div className="flex items-center gap-3">
                <div className="animate-spin size-4 border-2 border-accent border-t-transparent rounded-full" />
                <span className="text-xs text-accent">Đang xử lý...</span>
              </div>
              <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent rounded-full animate-pulse w-2/3" />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-[#dc2626]/10 border border-[#dc2626]/20 rounded-radius-lg p-3 flex items-center gap-2">
              <span className="text-xs text-[#dc2626]">{error}</span>
            </div>
          )}

          <Button size="sm" className="w-full" onClick={handleUpload} loading={uploading} disabled={chapters.length === 0}>
            Xác nhận upload
          </Button>
        </>
      )}
    </div>
  );
}
