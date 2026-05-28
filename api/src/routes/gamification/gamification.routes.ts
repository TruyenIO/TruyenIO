import type { FastifyInstance } from 'fastify';
import { GamificationService } from './gamification.service.js';
import { authenticate } from '../../middleware/auth.js';

const gamificationService = new GamificationService();

export async function gamificationRoutes(app: FastifyInstance) {
  app.post('/api/v1/gamification/checkin', { preHandler: [authenticate] }, async (request) => {
    return gamificationService.checkIn(request.user!.userId);
  });

  app.get('/api/v1/gamification/checkin', { preHandler: [authenticate] }, async (request) => {
    return gamificationService.getCheckinStatus(request.user!.userId);
  });

  app.get('/api/v1/gamification/achievements', { preHandler: [authenticate] }, async (request) => {
    return gamificationService.getAchievements(request.user!.userId);
  });
}
