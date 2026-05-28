import type { FastifyInstance } from 'fastify';
import { ReadingService } from './reading.service.js';
import { authenticate } from '../../middleware/auth.js';

const readingService = new ReadingService();

export async function readingRoutes(app: FastifyInstance) {
  app.post('/api/v1/reading/progress', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { chapter_id: string; story_id: string; progress: number };
    return readingService.saveProgress(request.user!.userId, body.chapter_id, body.story_id, body.progress);
  });

  app.get('/api/v1/reading/history', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return readingService.getHistory(
      request.user!.userId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });

  app.get('/api/v1/reading/continue', { preHandler: [authenticate] }, async (request) => {
    return readingService.getContinueReading(request.user!.userId);
  });
}
