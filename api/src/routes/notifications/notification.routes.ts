import type { FastifyInstance } from 'fastify';
import { NotificationService } from './notification.service.js';
import { PushService } from './push.service.js';
import { authenticate } from '../../middleware/auth.js';

const notificationService = new NotificationService();
const pushService = new PushService();

export async function notificationRoutes(app: FastifyInstance) {
  app.get('/api/v1/notifications', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return notificationService.list(
      request.user!.userId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '10', 10),
    );
  });

  app.post('/api/v1/notifications/:id/read', { preHandler: [authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    return notificationService.markRead(request.user!.userId, id);
  });

  app.post('/api/v1/notifications/read-all', { preHandler: [authenticate] }, async (request) => {
    return notificationService.markAllRead(request.user!.userId);
  });

  app.get('/api/v1/notifications/unread-count', { preHandler: [authenticate] }, async (request) => {
    return notificationService.getUnreadCount(request.user!.userId);
  });

  app.post('/api/v1/notifications/subscribe', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { endpoint: string; p256dh: string; auth: string };
    return pushService.subscribe(request.user!.userId, body);
  });

  app.post('/api/v1/notifications/unsubscribe', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { endpoint: string };
    return pushService.unsubscribe(request.user!.userId, body.endpoint);
  });
}
