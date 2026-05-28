import type { Metadata } from 'next';
import { ChapterContent } from './content';

interface Props {
  params: Promise<{ slug: string; chapterNum: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterNum } = await params;
  return {
    title: `Chương ${chapterNum}`,
    description: `Đọc chương ${chapterNum} của truyện ${slug.replace(/-/g, ' ')}`,
  };
}

export default async function ChapterPage({ params }: Props) {
  const { slug, chapterNum } = await params;
  return <ChapterContent slug={slug} chapterNum={parseInt(chapterNum, 10)} />;
}
