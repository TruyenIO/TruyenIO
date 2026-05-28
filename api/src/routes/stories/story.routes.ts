import type { FastifyInstance } from 'fastify';
import { StoryService } from './story.service.js';
import { createStorySchema, updateStorySchema, storyQuerySchema } from './story.schema.js';
import { ValidationError } from '../../utils/errors.js';
import { authenticate } from '../../middleware/auth.js';

const storyService = new StoryService();

export async function storyRoutes(app: FastifyInstance) {
  app.get('/api/v1/stories', async (request) => {
    const parsed = storyQuerySchema.safeParse(request.query);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    return storyService.list(parsed.data);
  });

  app.get('/api/v1/stories/:slug', async (request) => {
    const { slug } = request.params as { slug: string };
    return storyService.getBySlug(slug);
  });

  app.post('/api/v1/stories', { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = createStorySchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const story = await storyService.create(parsed.data, request.user!.userId);
    return reply.status(201).send({ data: story });
  });

  app.patch('/api/v1/stories/:slug', { preHandler: [authenticate] }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const parsed = updateStorySchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const story = await storyService.update(slug, request.user!.userId, parsed.data);
    return { data: story };
  });
}
