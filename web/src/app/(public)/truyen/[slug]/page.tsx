import type { Metadata } from 'next';
import { StoryDetailContent } from './content';
import { StoryStructuredData } from './story-structured-data';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Props {
  params: Promise<{ slug: string }>;
}

interface StoryData {
  id: string;
  title: string;
  slug: string;
  description: string;
  author: { display_name: string };
  author_name?: string;
  avg_rating: number;
  view_count: number;
  cover_url: string | null;
  created_at: string;
  genre_names: string[];
  genres?: { genre?: { id: string; name: string; slug: string }; id?: string; name?: string }[];
}

async function fetchStory(slug: string): Promise<StoryData | null> {
  try {
    const res = await fetch(`${API_URL}/api/v1/stories/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await fetchStory(slug);
  if (story) {
    return {
      title: story.title,
      description: story.description,
      openGraph: {
        title: story.title,
        description: story.description,
        images: story.cover_url ? [{ url: story.cover_url }] : [],
      },
    };
  }
  return {
    title: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
  };
}

export default async function StoryDetailPage({ params }: Props) {
  const { slug } = await params;
  const story = await fetchStory(slug);

  return (
    <>
      {story && (
        <StoryStructuredData
          story={{
            title: story.title,
            slug: story.slug,
            description: story.description,
            author: { display_name: story.author?.display_name || story.author_name || 'Ẩn danh' },
            avg_rating: story.avg_rating,
            view_count: story.view_count,
            cover_url: story.cover_url,
            created_at: story.created_at,
            genre_names: story.genre_names || [],
          }}
        />
      )}
      <StoryDetailContent slug={slug} />
    </>
  );
}
