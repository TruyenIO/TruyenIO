import type { FastifyInstance } from 'fastify';
import { UserService } from './user.service.js';
import { authenticate } from '../../middleware/auth.js';

const userService = new UserService();

export async function userRoutes(app: FastifyInstance) {
  app.get('/api/v1/users/me', { preHandler: [authenticate] }, async (request) => {
    return userService.getProfile(request.user!.userId);
  });

  app.patch('/api/v1/users/me', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { display_name?: string; avatar_url?: string };
    return userService.updateProfile(request.user!.userId, body);
  });

  app.post('/api/v1/users/me/change-password', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { current_password: string; new_password: string };
    return userService.changePassword(request.user!.userId, body.current_password, body.new_password);
  });

  app.get('/api/v1/users/me/history', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return userService.getReadingHistory(
      request.user!.userId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });
}
