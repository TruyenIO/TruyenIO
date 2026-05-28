'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useChapter } from '@/hooks/use-stories';
import { useSaveProgress } from '@/hooks/use-reading';
import { useReaderSettings } from '@/hooks/use-reader-settings';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { SettingsPanel } from './settings-panel';
import { AntiScreenshot } from '@/components/reader/anti-screenshot';

const CommentSection = dynamic(() =>
  import('@/components/comment/comment-section').then(m => ({ default: m.CommentSection })),
  { ssr: false, loading: () => <Skeleton className="h-12 w-full" /> },
);

type ChapterData = Record<string, unknown>;

const THEME_CLASSES: Record<string, string> = {
  light: '',
  dark: 'bg-[#1a1a2e] text-[#e0e0e0]',
  cream: 'bg-[#fffbeb] text-[#451a03]',
  green: 'bg-[#ecfdf5] text-[#052e16]',
  gray: 'bg-[#f1f5f9] text-[#0f172a]',
};

export function ChapterContent({ slug, chapterNum }: { slug: string; chapterNum: number }) {
  const { data: chapter, isLoading } = useChapter(slug, chapterNum);
  const saveProgress = useSaveProgress();
  const { settings, contentStyle } = useReaderSettings();
  const contentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const savedChapterRef = useRef<string | null>(null);

  const ch = (chapter || {}) as ChapterData;
  const chapterId = String(ch.id || '');
  const storyId = String(ch.story_id || '');
  const content = String(ch.content || '');

  const doSave = useCallback(() => {
    if (!chapterId || !storyId) return;
    const scrollPos = typeof window !== 'undefined'
      ? window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)
      : 0;
    const progress = Math.min(Math.max(scrollPos, 0), 1);
    progressRef.current = progress;
    saveProgress.mutate({ chapter_id: chapterId, story_id: storyId, progress });
  }, [chapterId, storyId, saveProgress]);

  useEffect(() => {
    if (!chapterId || !storyId) return;
    if (savedChapterRef.current === chapterId) return;
    savedChapterRef.current = chapterId;
    doSave();
  }, [chapterId, storyId, doSave]);

  useEffect(() => {
    if (!chapterId) return;
    const interval = setInterval(doSave, 30000);
    return () => clearInterval(interval);
  }, [chapterId, doSave]);

  useEffect(() => {
    if (!chapterId) return;
    window.addEventListener('beforeunload', doSave);
    return () => {
      doSave();
      window.removeEventListener('beforeunload', doSave);
    };
  }, [chapterId, doSave]);

  const router = useRouter();
  const prevNum = ch.prev_chapter_num as number | null;
  const nextNum = ch.next_chapter_num as number | null;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft' && prevNum) {
        router.push(`/doc/${slug}/${prevNum}`);
      } else if (e.key === 'ArrowRight' && nextNum) {
        router.push(`/doc/${slug}/${nextNum}`);
      } else if (e.key === ' ') {
        e.preventDefault();
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slug, prevNum, nextNum, router]);

  if (isLoading) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-10 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-1/2 mx-auto" />
        <Skeleton className="h-4 w-1/3 mx-auto" />
        <div className="space-y-3 mt-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-text-secondary">Chương không tồn tại</h1>
        <Link href={`/truyen/${slug}`} className="text-accent text-sm mt-4 inline-block">Về trang truyện</Link>
      </div>
    );
  }

  const themeClass = THEME_CLASSES[settings.theme] || THEME_CLASSES.light;
  const storyTitle = String(ch.story_title || '');
  const chapterTitle = ch.title ? String(ch.title) : '';

  return (
    <AntiScreenshot username={storyTitle}>
      <div className={`max-w-[720px] mx-auto px-6 py-10 min-h-screen transition-colors duration-200 ${themeClass}`}>
        <nav className="flex items-center gap-1.5 text-sm text-text-tertiary mb-6">
          <Link href="/" className="text-text-tertiary hover:text-accent no-underline">Trang chủ</Link>
          <span>/</span>
          <Link href={`/truyen/${slug}`} className="text-text-tertiary hover:text-accent no-underline">{storyTitle}</Link>
          <span>/</span>
          <span className="text-text-secondary">Chương {chapterNum}</span>
        </nav>
        <h1 className="text-xl font-bold text-center mb-1 tracking-tight" style={{ fontFamily: settings.fontFamily }}>{storyTitle}</h1>
        <p className="text-sm text-text-secondary text-center mb-8">
          Chương {chapterNum}{chapterTitle ? `: ${chapterTitle}` : ''}
        </p>

        <div
          ref={contentRef}
          style={contentStyle}
          className="rounded-radius-lg p-6 transition-colors duration-200 space-y-[1.2em]"
        >
          {content.split('\n').map((p: string, i: number) => (
            <p key={i} style={{ fontSize: `${settings.fontSize}px`, fontFamily: settings.fontFamily, lineHeight: settings.lineHeight }}>{p || '\u00A0'}</p>
          ))}
        </div>

        <div className="flex justify-between mt-10 gap-3">
          {prevNum ? (
            <Link href={`/doc/${slug}/${prevNum}`} className="flex-1">
              <Button variant="outline" className="w-full justify-center">‹ Chương trước</Button>
            </Link>
          ) : <div className="flex-1" />}
          {nextNum ? (
            <Link href={`/doc/${slug}/${nextNum}`} className="flex-1">
              <Button className="w-full justify-center">Chương sau ›</Button>
            </Link>
          ) : <div className="flex-1" />}
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <CommentSection chapterId={chapterId} />
        </div>

        <SettingsPanel contentRef={contentRef} />
      </div>
    </AntiScreenshot>
  );
}
