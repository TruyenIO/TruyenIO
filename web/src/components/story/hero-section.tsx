import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  title: string;
  author: string;
  tags: string[];
  description: string;
}

export function HeroSection({ title, author, tags, description }: HeroSectionProps) {
  return (
    <div className="bg-bg-card border border-border rounded-radius-lg p-8 mb-10 flex gap-8 max-md:flex-col max-md:items-center max-md:text-center max-md:p-5">
      <div className="w-[200px] aspect-[3/4] flex-shrink-0 bg-accent-light rounded-radius flex items-center justify-center text-accent text-5xl max-md:w-[140px]">
        📖
      </div>
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-1 tracking-tight">{title}</h1>
        <p className="text-text-secondary text-sm mb-3">Tác giả · {author}</p>
        <div className="flex gap-1.5 flex-wrap mb-4">
          {tags.map(tag => (
            <span key={tag} className="text-[11px] px-2.5 py-0.5 rounded-[3px] bg-accent-light text-accent font-medium border border-border">
              {tag}
            </span>
          ))}
        </div>
        <p className="text-text-secondary text-sm leading-relaxed mb-5 line-clamp-3">{description}</p>
        <div className="flex gap-2.5">
          <Button>Đọc từ đầu</Button>
          <Button variant="outline">Theo dõi</Button>
        </div>
      </div>
    </div>
  );
}
