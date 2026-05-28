import type { FastifyInstance } from 'fastify';
import { EventService } from './event.service.js';
import { authenticate } from '../../middleware/auth.js';

const eventService = new EventService();

export async function eventRoutes(app: FastifyInstance) {
  app.get('/api/v1/events', async () => {
    return eventService.listActive();
  });

  app.post('/api/v1/events/:id/claim', { preHandler: [authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    return eventService.claimReward(request.user!.userId, id);
  });
}
