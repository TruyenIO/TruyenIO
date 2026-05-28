import type { FastifyInstance } from 'fastify';
import { ReadingListService } from './reading-list.service.js';
import { authenticate } from '../../middleware/auth.js';

const readingListService = new ReadingListService();

export async function readingListRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);

  app.get('/api/v1/reading-lists', async (request) => {
    return readingListService.listByUser(request.user!.userId);
  });

  app.post('/api/v1/reading-lists', async (request) => {
    const body = request.body as { name: string; is_public?: boolean };
    return readingListService.create(request.user!.userId, body.name, body.is_public);
  });

  app.delete('/api/v1/reading-lists/:id', async (request) => {
    const { id } = request.params as { id: string };
    return readingListService.delete(request.user!.userId, id);
  });

  app.get('/api/v1/reading-lists/:id', async (request) => {
    const { id } = request.params as { id: string };
    return readingListService.getListWithItems(id);
  });

  app.post('/api/v1/reading-lists/:id/items', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { story_id: string };
    return readingListService.addItem(request.user!.userId, id, body.story_id);
  });

  app.delete('/api/v1/reading-lists/items/:itemId', async (request) => {
    const { itemId } = request.params as { itemId: string };
    return readingListService.removeItem(request.user!.userId, itemId);
  });
}
