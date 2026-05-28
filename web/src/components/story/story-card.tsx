import Link from 'next/link';
import { Card, CardCover, CardBody } from '@/components/ui/card';

interface StoryCardProps {
  title: string;
  slug: string;
  avg_rating: number;
  chapter_count: number;
  latest_chapter_num: number | null;
  is_new?: boolean;
  is_hot?: boolean;
}

export function StoryCard({ title, slug, avg_rating, chapter_count, is_new, is_hot }: StoryCardProps) {
  return (
    <Link href={`/truyen/${slug}`} className="no-underline">
      <Card className="hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
        <CardCover>
          {(is_new || is_hot) && (
            <span className="absolute top-2 left-2 bg-accent text-white text-[10px] font-semibold px-2 py-0.5 rounded-[3px] tracking-wide shadow-[0_0_12px_rgba(255,90,0,0.4)]">
              {is_new ? 'Mới' : 'Hot'}
            </span>
          )}
          📖
        </CardCover>
        <CardBody>
          <div className="text-xs font-semibold leading-tight mb-1 line-clamp-2">{title}</div>
          <div className="text-[11px] text-text-tertiary flex gap-2 items-center">
            <span className="text-accent font-medium">★ {avg_rating}</span>
            <span className="text-border">·</span>
            <span>{chapter_count} chương</span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}
