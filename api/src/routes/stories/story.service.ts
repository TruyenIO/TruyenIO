import { supabase } from '../../db/supabase.js';
import { NotFoundError } from '../../utils/errors.js';
import type { CreateStoryInput, StoryQueryInput } from './story.schema.js';

export class StoryService {
  async list(query: StoryQueryInput) {
    let dbQuery = supabase
      .from('stories')
      .select('*, genres:story_genres(genre:genres(id, name, slug))', { count: 'exact' });

    if (query.search) {
      dbQuery = dbQuery.textSearch('title', query.search, { config: 'simple' });
    }
    if (query.genre) {
      dbQuery = dbQuery.eq('genres.genre.slug', query.genre);
    }
    if (query.status) {
      dbQuery = dbQuery.eq('status', query.status);
    }

    const sortMap = {
      latest: { column: 'created_at', ascending: false },
      popular: { column: 'view_count', ascending: false },
      rating: { column: 'avg_rating', ascending: false },
    };
    const sort = sortMap[query.sort];
    dbQuery = dbQuery.order(sort.column, { ascending: sort.ascending });

    const from = (query.page - 1) * query.per_page;
    const to = from + query.per_page - 1;
    dbQuery = dbQuery.range(from, to);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    return {
      data: data || [],
      total: count || 0,
      page: query.page,
      per_page: query.per_page,
      has_more: count ? from + query.per_page < count : false,
    };
  }

  async getBySlug(slug: string) {
    const { data: story, error } = await supabase
      .from('stories')
      .select('*, genres:story_genres(genre:genres(id, name, slug))')
      .eq('slug', slug)
      .single();

    if (error || !story) throw new NotFoundError('Story', slug);
    return story;
  }

  async create(input: CreateStoryInput, authorId: string) {
    const slug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const { data: story, error } = await supabase
      .from('stories')
      .insert({
        title: input.title,
        slug,
        description: input.description,
        author_id: authorId,
        is_mature: input.is_mature,
      })
      .select()
      .single();

    if (error) throw error;

    if (input.genre_ids.length > 0) {
      await supabase.from('story_genres').insert(
        input.genre_ids.map(genre_id => ({ story_id: story.id, genre_id }))
      );
    }

    return story;
  }

  async update(slug: string, userId: string, input: Partial<CreateStoryInput>) {
    const { data: story } = await supabase
      .from('stories')
      .select('author_id')
      .eq('slug', slug)
      .single();

    if (!story) throw new NotFoundError('Story', slug);

    const { data, error } = await supabase
      .from('stories')
      .update(input)
      .eq('slug', slug)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
