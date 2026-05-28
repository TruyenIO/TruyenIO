import { supabase } from '../../db/supabase.js';
import { NotFoundError, ForbiddenError, ConflictError } from '../../utils/errors.js';

export class ChapterService {
  async listByStory(storySlug: string) {
    const { data: story } = await supabase
      .from('stories')
      .select('id')
      .eq('slug', storySlug)
      .single();

    if (!story) throw new NotFoundError('Story', storySlug);

    const { data: chapters, error } = await supabase
      .from('chapters')
      .select('id, chapter_number, title, word_count, is_paid, price, created_at')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .order('chapter_number', { ascending: true });

    if (error) throw error;
    return chapters || [];
  }

  async getChapter(storySlug: string, chapterNum: number) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, title, slug')
      .eq('slug', storySlug)
      .single();

    if (!story) throw new NotFoundError('Story', storySlug);

    const { data: chapter, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('story_id', story.id)
      .eq('chapter_number', chapterNum)
      .eq('status', 'published')
      .single();

    if (error || !chapter) throw new NotFoundError('Chapter', `${chapterNum}`);

    const { data: prev } = await supabase
      .from('chapters')
      .select('chapter_number')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .lt('chapter_number', chapterNum)
      .order('chapter_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: next } = await supabase
      .from('chapters')
      .select('chapter_number')
      .eq('story_id', story.id)
      .eq('status', 'published')
      .gt('chapter_number', chapterNum)
      .order('chapter_number', { ascending: true })
      .limit(1)
      .maybeSingle();

    return {
      ...chapter,
      story_title: story.title,
      story_slug: story.slug,
      prev_chapter_num: prev?.chapter_number || null,
      next_chapter_num: next?.chapter_number || null,
    };
  }

  async createChapter(storySlug: string, userId: string, data: {
    chapter_number: number; title?: string; content: string; price?: number; is_paid?: boolean;
  }) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, author_id')
      .eq('slug', storySlug)
      .single();
    if (!story) throw new NotFoundError('Story', storySlug);
    if (story.author_id !== userId) throw new ForbiddenError('Not your story');

    const { data: existing } = await supabase
      .from('chapters')
      .select('id')
      .eq('story_id', story.id)
      .eq('chapter_number', data.chapter_number)
      .maybeSingle();
    if (existing) throw new ConflictError('Chapter number already exists');

    const wordCount = data.content.replace(/\s/g, '').length;

    const { data: chapter, error } = await supabase
      .from('chapters')
      .insert({
        story_id: story.id,
        chapter_number: data.chapter_number,
        title: data.title || '',
        content: data.content,
        word_count: wordCount,
        price: data.price || 0,
        is_paid: data.is_paid || false,
        status: 'published',
      })
      .select()
      .single();

    if (error) throw error;

    // Update story word count
    await supabase.rpc('update_story_word_count', { p_story_id: story.id });

    return chapter;
  }

  async updateChapter(storySlug: string, userId: string, chapterNum: number, data: {
    title?: string; content?: string; price?: number; is_paid?: boolean; status?: string;
  }) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, author_id')
      .eq('slug', storySlug)
      .single();
    if (!story) throw new NotFoundError('Story', storySlug);
    if (story.author_id !== userId) throw new ForbiddenError('Not your story');

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.content !== undefined) {
      updateData.content = data.content;
      updateData.word_count = data.content.replace(/\s/g, '').length;
    }
    if (data.price !== undefined) updateData.price = data.price;
    if (data.is_paid !== undefined) updateData.is_paid = data.is_paid;
    if (data.status !== undefined) updateData.status = data.status;
    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('chapters')
      .update(updateData)
      .eq('story_id', story.id)
      .eq('chapter_number', chapterNum);

    if (error) throw error;
    return { success: true };
  }

  async batchCreateChapters(storySlug: string, userId: string, chapters: {
    chapter_number: number; title?: string; content: string;
  }[]) {
    const { data: story } = await supabase
      .from('stories')
      .select('id, author_id')
      .eq('slug', storySlug)
      .single();
    if (!story) throw new NotFoundError('Story', storySlug);
    if (story.author_id !== userId) throw new ForbiddenError('Not your story');

    const inserts = chapters.map(ch => ({
      story_id: story.id,
      chapter_number: ch.chapter_number,
      title: ch.title || '',
      content: ch.content,
      word_count: ch.content.replace(/\s/g, '').length,
      status: 'published' as const,
    }));

    const { data, error } = await supabase.from('chapters').insert(inserts).select();
    if (error) throw error;

    return data || [];
  }
}
