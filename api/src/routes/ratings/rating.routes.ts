import type { FastifyInstance } from 'fastify';
import { RatingService } from './rating.service.js';
import { authenticate } from '../../middleware/auth.js';

const ratingService = new RatingService();

export async function ratingRoutes(app: FastifyInstance) {
  app.post('/api/v1/stories/:storyId/rate', { preHandler: [authenticate] }, async (request) => {
    const { storyId } = request.params as { storyId: string };
    const body = request.body as { rating: number };
    return ratingService.rate(request.user!.userId, storyId, body.rating);
  });

  app.get('/api/v1/stories/:storyId/rating', { preHandler: [authenticate] }, async (request) => {
    const { storyId } = request.params as { storyId: string };
    return ratingService.getUserRating(request.user!.userId, storyId);
  });
}
