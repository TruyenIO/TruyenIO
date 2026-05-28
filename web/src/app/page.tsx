'use client';

import { StoryCard } from '@/components/story/story-card';
import { StoryGrid } from '@/components/story/story-grid';
import { useContinueReading } from '@/hooks/use-reading';
import { useStories } from '@/hooks/use-stories';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const HeroSection = dynamic(() =>
  import('@/components/story/hero-section').then(m => ({ default: m.HeroSection })),
  { ssr: false, loading: () => <div className="bg-bg-card border border-border rounded-radius-lg p-8 mb-10 animate-pulse"><div className="h-6 w-48 bg-border rounded" /></div> },
);

export default function HomePage() {
  const { data: continueReading, isLoading: readingLoading } = useContinueReading();
  const { data: storiesData, isLoading: storiesLoading } = useStories({ sort: 'popular', page: 1 });
  const stories = storiesData?.data || [];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <HeroSection
        title="Đế Vương Thiên Hạ"
        author="Tàng Thư Viện"
        tags={['Kiếm Hiệp', 'Huyền Huyễn', 'Ngôn Tình']}
        description="Chàng trai trẻ xuyên không vào thế giới tu chân, mang theo trí nhớ của kiếp trước để bước lên con đường chinh phục thiên hạ. Liệu hắn có thể thay đổi vận mệnh và trở thành bá chủ?"
      />

      {!readingLoading && continueReading && continueReading.length > 0 && (
        <>
          <h2 className="text-lg font-semibold mb-5 tracking-tight">
            Đọc <span className="text-accent">tiếp</span>
          </h2>
          <div className="flex flex-col max-w-[600px] mb-10">
            {continueReading.map((item) => (
              <Link
                key={item.chapter_id}
                href={`/doc/${item.stories.slug}/${item.chapters.chapter_number}`}
                className="flex items-center justify-between px-4 py-2.5 border-b border-border hover:bg-accent-light transition-colors cursor-pointer first:border-t no-underline"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium truncate">
                    {item.stories.title} · Chương {item.chapters.chapter_number}
                  </div>
                  <div className="mt-1.5 w-full h-1 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${Math.min(item.progress * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <span className="ml-3 text-xs text-accent shrink-0">Đọc tiếp →</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="text-lg font-semibold mb-5 tracking-tight">
        Truyện <span className="text-accent">đề cử</span>
      </h2>
      {storiesLoading ? (
        <StoryGrid>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-bg-card border border-border rounded-radius p-4 animate-pulse">
              <div className="h-32 bg-border rounded-radius mb-2" />
              <div className="h-4 bg-border rounded w-3/4 mb-1" />
              <div className="h-3 bg-border rounded w-1/2" />
            </div>
          ))}
        </StoryGrid>
      ) : stories.length > 0 ? (
        <StoryGrid>
          {stories.map((story: { title: string; slug: string; avg_rating: number; chapter_count: number; latest_chapter_num: number | null; is_new?: boolean; is_hot?: boolean }) => (
            <StoryCard
              key={story.slug}
              title={story.title}
              slug={story.slug}
              avg_rating={story.avg_rating}
              chapter_count={story.chapter_count}
              latest_chapter_num={story.latest_chapter_num}
            />
          ))}
        </StoryGrid>
      ) : (
        <div className="text-center py-12">
          <p className="text-sm text-text-tertiary">Không có truyện nào.</p>
        </div>
      )}
    </div>
  );
}
