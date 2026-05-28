import { supabase } from '../../db/supabase.js';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors.js';
import { parseTxtChapters } from '../../utils/txt-parser.js';

export class UploadService {
  async uploadTxt(userId: string, userRole: string, storySlug: string, content: string) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, author_id')
      .eq('slug', storySlug)
      .single();

    if (!story) throw new NotFoundError('Story', storySlug);

    const isAdmin = userRole === 'admin';
    if (!isAdmin && story.author_id !== userId) {
      throw new ForbiddenError('You are not the author of this story');
    }

    const chapters = parseTxtChapters(content);

    const errors: { chapter: number; message: string }[] = [];
    for (const ch of chapters) {
      if (ch.word_count < 50) {
        errors.push({ chapter: ch.chapter_number, message: `Word count (${ch.word_count}) below minimum 50` });
      }
    }
    if (errors.length > 0) {
      throw new ValidationError(errors.map(e => ({ field: `chapter_${e.chapter}`, message: e.message })));
    }

    const rows = chapters.map(ch => ({
      story_id: story.id,
      chapter_number: ch.chapter_number,
      title: ch.title,
      content: ch.content,
      word_count: ch.word_count,
    }));

    const { error } = await supabase.from('chapters').insert(rows);

    if (error) throw error;

    const { count } = await supabase
      .from('chapters')
      .select('*', { count: 'exact', head: true })
      .eq('story_id', story.id);

    if (count !== null) {
      await supabase.from('stories').update({ chapter_count: count }).eq('id', story.id);
    }

    return {
      total_chapters: chapters.length,
      inserted: chapters.length,
    };
  }
}
