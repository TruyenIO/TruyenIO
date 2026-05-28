import type { FastifyInstance } from 'fastify';
import { ChapterService } from './chapter.service.js';
import { authenticate } from '../../middleware/auth.js';
import { ValidationError } from '../../utils/errors.js';

const chapterService = new ChapterService();

export async function chapterRoutes(app: FastifyInstance) {
  app.get('/api/v1/stories/:slug/chapters', async (request) => {
    const { slug } = request.params as { slug: string };
    return chapterService.listByStory(slug);
  });

  app.get('/api/v1/stories/:slug/chapters/:num', async (request) => {
    const { slug, num } = request.params as { slug: string; num: string };
    return chapterService.getChapter(slug, parseInt(num, 10));
  });

  app.post('/api/v1/stories/:slug/chapters', { preHandler: [authenticate] }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const body = request.body as { chapter_number: number; title?: string; content: string; price?: number; is_paid?: boolean };
    if (!body.chapter_number || !body.content) {
      throw new ValidationError([
        ...(!body.chapter_number ? [{ field: 'chapter_number', message: 'Required' }] : []),
        ...(!body.content ? [{ field: 'content', message: 'Required' }] : []),
      ]);
    }
    const chapter = await chapterService.createChapter(slug, request.user!.userId, body);
    return reply.status(201).send({ data: chapter });
  });

  app.patch('/api/v1/stories/:slug/chapters/:num', { preHandler: [authenticate] }, async (request) => {
    const { slug, num } = request.params as { slug: string; num: string };
    const body = request.body as { title?: string; content?: string; price?: number; is_paid?: boolean; status?: string };
    return chapterService.updateChapter(slug, request.user!.userId, parseInt(num, 10), body);
  });

  app.post('/api/v1/stories/:slug/chapters/batch', { preHandler: [authenticate] }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const body = request.body as { chapters: { chapter_number: number; title?: string; content: string }[] };
    if (!body.chapters || !Array.isArray(body.chapters) || body.chapters.length === 0) {
      throw new ValidationError([{ field: 'chapters', message: 'Must be a non-empty array' }]);
    }
    const result = await chapterService.batchCreateChapters(slug, request.user!.userId, body.chapters);
    return reply.status(201).send({ data: result });
  });
}
