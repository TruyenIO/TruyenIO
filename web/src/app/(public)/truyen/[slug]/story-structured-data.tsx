interface StoryStructuredDataProps {
  story: {
    title: string;
    slug: string;
    description: string;
    author: { display_name: string };
    avg_rating: number;
    view_count: number;
    cover_url: string | null;
    created_at: string;
    genre_names: string[];
  };
}

export function StoryStructuredData({ story }: StoryStructuredDataProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: story.title,
    url: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/truyen/${story.slug}`,
    description: story.description,
    image: story.cover_url,
    author: {
      '@type': 'Person',
      name: story.author.display_name,
    },
    aggregateRating: story.avg_rating > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: story.avg_rating,
      bestRating: 5,
      worstRating: 0,
      ratingCount: story.view_count,
    } : undefined,
    genre: story.genre_names,
    datePublished: story.created_at,
    inLanguage: 'vi',
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
