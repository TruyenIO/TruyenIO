import { z } from 'zod';

export const createStorySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).default(''),
  genre_ids: z.array(z.string().uuid()).max(5).default([]),
  is_mature: z.boolean().default(false),
});

export const updateStorySchema = createStorySchema.partial();

export const storyQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
  sort: z.enum(['latest', 'popular', 'rating']).default('latest'),
  genre: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(['ongoing', 'completed', 'paused']).optional(),
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type StoryQueryInput = z.infer<typeof storyQuerySchema>;
