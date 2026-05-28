'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearch } from '@/hooks/use-search';
import { StoryGrid } from '@/components/story/story-grid';
import { StoryCard } from '@/components/story/story-card';
import { StoryCardSkeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/ui/pagination';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface StoryItem {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  avg_rating: number;
  chapter_count: number;
  latest_chapter_num: number | null;
  genres: string[];
}

interface StoryListResponse {
  data: StoryItem[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

const GENRES = [
  { value: '', label: 'Tất cả thể loại' },
  { value: 'kiem-hiep', label: 'Kiếm Hiệp' },
  { value: 'huyen-huyen', label: 'Huyền Huyễn' },
  { value: 'ngon-tinh', label: 'Ngôn Tình' },
  { value: 'tu-chan', label: 'Tu Chân' },
];

const SORTS = [
  { value: 'latest', label: 'Mới nhất' },
  { value: 'popular', label: 'Phổ biến' },
  { value: 'rating', label: 'Đánh giá' },
];

const STATUSES = [
  { value: '', label: 'Tất cả' },
  { value: 'ongoing', label: 'Đang ra' },
  { value: 'completed', label: 'Hoàn thành' },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('latest');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useSearch({
    q: searchQuery || undefined,
    genre: genre || undefined,
    sort,
    page,
  });

  const result = data as StoryListResponse | undefined;
  const storyList = result?.data || [];

  useEffect(() => {
    if (!searchQuery) return;
    const timer = setTimeout(() => {
      setSearchQuery(query);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [query, searchQuery]);

  const handleSearch = useCallback(() => {
    setSearchQuery(query);
    setPage(1);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Tìm kiếm <span className="text-accent">truyện</span></h1>

      <div className="relative mb-5">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">🔍</span>
        <input
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-bg text-text border border-border rounded-radius outline-none transition-colors focus:border-accent placeholder:text-text-tertiary font-sans"
          placeholder="Nhập tên truyện..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          className="px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none focus:border-accent font-sans"
          value={genre}
          onChange={(e) => { setGenre(e.target.value); setPage(1); }}
        >
          {GENRES.map((g) => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>

        <select
          className="px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none focus:border-accent font-sans"
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <select
          className="px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none focus:border-accent font-sans"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {!searchQuery && (
        <div className="flex flex-col items-center py-20 gap-3">
          <span className="text-4xl">📚</span>
          <p className="text-sm text-text-tertiary">Nhập từ khóa để tìm kiếm</p>
        </div>
      )}

      {isLoading && searchQuery && (
        <StoryGrid>
          {Array.from({ length: 6 }).map((_, i) => (
            <StoryCardSkeleton key={i} />
          ))}
        </StoryGrid>
      )}

      {isError && searchQuery && (
        <div className="flex flex-col items-center py-20 gap-3">
          <span className="text-4xl">⚠️</span>
          <p className="text-sm font-medium text-text">Tìm kiếm thất bại</p>
          <p className="text-xs text-text-tertiary">
            {error instanceof Error ? error.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.'}
          </p>
          <Button variant="outline" size="sm" onClick={handleSearch}>Thử lại</Button>
        </div>
      )}

      {!isLoading && !isError && searchQuery && storyList.length === 0 && (
        <div className="flex flex-col items-center py-20 gap-3">
          <span className="text-4xl">🔍</span>
          <p className="text-sm font-medium text-text">Không tìm thấy truyện nào</p>
          <p className="text-xs text-text-tertiary">Thử thay đổi từ khóa hoặc bộ lọc tìm kiếm</p>
        </div>
      )}

      {!isLoading && storyList.length > 0 && (
        <>
          <p className="text-xs text-text-tertiary mb-4">
            Tìm thấy {result?.total || 0} kết quả cho &quot;{searchQuery}&quot;
          </p>
          <StoryGrid>
            {storyList.map((story) => (
              <StoryCard
                key={story.id}
                title={story.title}
                slug={story.slug}
                avg_rating={story.avg_rating}
                chapter_count={story.chapter_count}
                latest_chapter_num={story.latest_chapter_num}
              />
            ))}
          </StoryGrid>
          {result && (
            <Pagination
              page={result.page}
              perPage={result.per_page}
              total={result.total}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
}
