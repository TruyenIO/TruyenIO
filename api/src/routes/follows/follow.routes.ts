import type { FastifyInstance } from 'fastify';
import { FollowService } from './follow.service.js';
import { authenticate } from '../../middleware/auth.js';

const followService = new FollowService();

export async function followRoutes(app: FastifyInstance) {
  app.post('/api/v1/stories/:storyId/follow', { preHandler: [authenticate] }, async (request) => {
    const { storyId } = request.params as { storyId: string };
    return followService.follow(request.user!.userId, storyId);
  });

  app.delete('/api/v1/stories/:storyId/follow', { preHandler: [authenticate] }, async (request) => {
    const { storyId } = request.params as { storyId: string };
    return followService.unfollow(request.user!.userId, storyId);
  });

  app.get('/api/v1/stories/:storyId/follow', { preHandler: [authenticate] }, async (request) => {
    const { storyId } = request.params as { storyId: string };
    return followService.isFollowed(request.user!.userId, storyId);
  });
}
