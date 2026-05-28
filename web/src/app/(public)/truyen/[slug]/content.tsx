'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStory, useChapters } from '@/hooks/use-stories';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api-client';
import { useIsFollowed, useFollow } from '@/hooks/use-follow';
import { useUserRating, useRateStory } from '@/hooks/use-rating';

type ApiData = Record<string, unknown>;
type ChapterItem = Record<string, unknown>;
type GenreItem = { genre?: { id: string; name: string; slug: string }; id?: string; name?: string };

export function StoryDetailContent({ slug }: { slug: string }) {
  const { data: story, isLoading, isError, error } = useStory(slug);
  const { data: chapters } = useChapters(slug);
  const { toast } = useToast();
  const [showAll, setShowAll] = useState(false);
  const storyId = String((story as ApiData)?.id || '');
  const { data: followData } = useIsFollowed(storyId);
  const followMutation = useFollow(storyId);
  const { data: ratingData } = useUserRating(storyId);
  const rateMutation = useRateStory(storyId);
  const isFollowed = (followData as { followed?: boolean })?.followed;
  const userRating = (ratingData as { rating?: number | null })?.rating;

  if (isError) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-text-secondary mb-2">Không thể tải truyện</h1>
        <p className="text-sm text-text-tertiary mb-6">
          {error instanceof ApiError ? error.message : 'Đã có lỗi xảy ra. Vui lòng thử lại sau.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => window.location.reload()} variant="primary">Thử lại</Button>
          <Link href="/"><Button variant="outline">Về trang chủ</Button></Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-8 animate-pulse">
        <div className="bg-bg-card border border-border rounded-radius-lg p-8 flex gap-8">
          <Skeleton className="w-[200px] aspect-[3/4] rounded-radius" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-text-secondary">Truyện không tồn tại</h1>
        <Link href="/" className="text-accent text-sm mt-4 inline-block">Về trang chủ</Link>
      </div>
    );
  }

  const storyData = story as ApiData;
  const chapterList = (chapters || []) as ChapterItem[];
  const genres = (storyData.genres || []) as GenreItem[];
  const displayedChapters = showAll ? chapterList : chapterList.slice(0, 20);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <nav className="flex items-center gap-1.5 text-sm text-text-tertiary mb-6">
        <Link href="/" className="text-text-tertiary hover:text-accent no-underline">Trang chủ</Link>
        <span>/</span>
        <span className="text-text-secondary">{String(storyData.title || '')}</span>
      </nav>
      <div className="bg-bg-card border border-border rounded-radius-lg p-8 mb-10 flex gap-8 max-md:flex-col max-md:p-5">
        <div className="w-[200px] aspect-[3/4] flex-shrink-0 bg-accent-light rounded-radius flex items-center justify-center text-accent text-5xl max-md:w-[140px]">
          📖
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-1 tracking-tight">{String(storyData.title || '')}</h1>
          <p className="text-text-secondary text-sm mb-3">Tác giả · {String(storyData.author_name || 'Ẩn danh')}</p>
          {genres.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mb-4">
              {genres.map((g, idx) => (
                <span key={(g.genre?.id || g.id || idx) as string} className="text-[11px] px-2.5 py-0.5 rounded-[3px] bg-accent-light text-accent font-medium border border-border">
                  {String(g.genre?.name || g.name || '')}
                </span>
              ))}
            </div>
          )}
          <p className="text-text-secondary text-sm leading-relaxed mb-5 line-clamp-3">{String(storyData.description || '')}</p>
          <div className="flex gap-4 text-xs text-text-tertiary mb-5">
            <span className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  className={`text-sm bg-none border-none cursor-pointer transition-colors ${
                    (userRating || 0) >= star ? 'text-yellow-500' : 'text-text-tertiary'
                  }`}
                  onClick={() => rateMutation.mutate(star)}
                  disabled={rateMutation.isPending}
                  aria-label={`Đánh giá ${star} sao`}
                >
                  ★
                </button>
              ))}
              <span className="text-text-tertiary ml-1">({String(storyData.avg_rating || '0')})</span>
            </span>
            <span>{String(storyData.view_count || 0)} lượt xem</span>
            <span>{String(storyData.follow_count || 0)} theo dõi</span>
          </div>
          <div className="flex gap-2.5">
            {chapterList.length > 0 && (
              <Link href={`/doc/${slug}/${String(chapterList[0].chapter_number || '1')}`}>
                <Button>Đọc từ đầu</Button>
              </Link>
            )}
            <Button
              variant={isFollowed ? 'primary' : 'outline'}
              onClick={() => followMutation.mutate(!isFollowed)}
              loading={followMutation.isPending}
            >
              {isFollowed ? 'Đang theo dõi' : 'Theo dõi'}
            </Button>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-5 tracking-tight">Danh sách <span className="text-accent">chương</span></h2>
      {chapterList.length > 0 ? (
        <>
          <div className="flex flex-col max-w-[600px]">
            {displayedChapters.map((ch) => (
              <Link
                key={String(ch.id || '')}
                href={`/doc/${slug}/${String(ch.chapter_number || '')}`}
                className="flex items-center justify-between px-4 py-2.5 border-b border-border hover:bg-accent-light transition-colors no-underline first:border-t"
              >
                <div>
                  <div className="text-xs font-medium">
                    Chương {String(ch.chapter_number || '')}{ch.title ? `: ${String(ch.title)}` : ''}
                  </div>
                  <div className="text-[11px] text-text-tertiary">{String(ch.word_count || 0)} từ</div>
                </div>
                {(ch.is_paid as unknown as boolean) && <span className="text-xs text-accent font-semibold">{String(ch.price || 0)} Xu</span>}
              </Link>
            ))}
          </div>
          {chapterList.length > 20 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="mt-4 text-xs text-accent bg-none border-none cursor-pointer hover:underline"
            >
              {showAll ? 'Thu gọn' : `Xem tất cả ${chapterList.length} chương`}
            </button>
          )}
        </>
      ) : (
        <EmptyState
          icon="📖"
          title="Chưa có chương nào"
          description="Truyện này chưa có chương nào. Quay lại sau nhé!"
          action={<Link href="/"><Button variant="outline" size="sm">Khám phá truyện khác</Button></Link>}
        />
      )}
    </div>
  );
}
