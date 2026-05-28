import type { FastifyInstance } from 'fastify';
import { AdminService } from './admin.service.js';
import { SensitiveWordService } from './sensitive-word.service.js';
import { EventService } from '../events/event.service.js';
import { PromotionService } from './promotion.service.js';
import { PayoutAdminService } from './payout.service.js';
import { authenticate, authorize } from '../../middleware/auth.js';

const adminService = new AdminService();
const sensitiveWordService = new SensitiveWordService();
const eventService = new EventService();
const promotionService = new PromotionService();
const payoutAdminService = new PayoutAdminService();

export async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', authorize('admin'));

  app.get('/api/v1/admin/dashboard', async () => {
    return adminService.getDashboardStats();
  });

  app.get('/api/v1/admin/users', async (request) => {
    const query = request.query as { page?: string; per_page?: string; search?: string; role?: string };
    return adminService.listUsers(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
      query.search,
      query.role,
    );
  });

  app.patch('/api/v1/admin/users/:id/role', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { role: string };
    return adminService.updateUserRole(id, body.role);
  });

  app.post('/api/v1/admin/users/:id/ban', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { reason: string };
    return adminService.banUser(id, body.reason);
  });

  app.get('/api/v1/admin/stories/moderation', async (request) => {
    const query = request.query as { page?: string; per_page?: string; status?: string };
    return adminService.listStoriesForModeration(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
      query.status,
    );
  });

  app.post('/api/v1/admin/stories/:id/approve', async (request) => {
    const { id } = request.params as { id: string };
    return adminService.approveStory(id);
  });

  app.post('/api/v1/admin/stories/:id/reject', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { reason: string };
    return adminService.rejectStory(id, body.reason);
  });

  app.get('/api/v1/admin/config', async () => {
    return adminService.getSystemConfig();
  });

  app.patch('/api/v1/admin/config', async (request) => {
    const body = request.body as { key: string; value: unknown };
    return adminService.updateSystemConfig(body.key, body.value);
  });

  app.get('/api/v1/admin/sensitive-words', async () => {
    return sensitiveWordService.listWords();
  });

  app.post('/api/v1/admin/sensitive-words', async (request) => {
    const body = request.body as { word: string; replacement?: string };
    return sensitiveWordService.addWord(body.word, body.replacement);
  });

  app.patch('/api/v1/admin/sensitive-words/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { word: string; replacement?: string };
    return sensitiveWordService.updateWord(id, body.word, body.replacement);
  });

  app.delete('/api/v1/admin/sensitive-words/:id', async (request) => {
    const { id } = request.params as { id: string };
    await sensitiveWordService.removeWord(id);
    return { success: true };
  });

  app.post('/api/v1/admin/sensitive-words/check', async (request) => {
    const body = request.body as { text: string };
    return sensitiveWordService.checkContent(body.text);
  });

  app.get('/api/v1/admin/events', async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return eventService.listAll(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });

  app.post('/api/v1/admin/events', async (request) => {
    const body = request.body as { title: string; description?: string; type?: string; start_date: string; end_date: string; rewards?: Record<string, unknown> };
    return eventService.create(body);
  });

  app.patch('/api/v1/admin/events/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as Partial<{ title: string; description: string; type: string; start_date: string; end_date: string; rewards: Record<string, unknown>; is_active: boolean }>;
    return eventService.update(id, body);
  });

  app.delete('/api/v1/admin/events/:id', async (request) => {
    const { id } = request.params as { id: string };
    return eventService.deleteEvent(id);
  });

  app.get('/api/v1/admin/promotions', async () => {
    return promotionService.listActive();
  });

  app.post('/api/v1/admin/promotions', async (request) => {
    const body = request.body as { story_id: string; tier: string; price: number; start_date?: string; end_date: string };
    return promotionService.create(body);
  });

  app.delete('/api/v1/admin/promotions/:id', async (request) => {
    const { id } = request.params as { id: string };
    return promotionService.delete(id);
  });

  app.get('/api/v1/admin/payout-requests', async (request) => {
    const query = request.query as { page?: string; per_page?: string; status?: string };
    return payoutAdminService.listRequests(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
      query.status,
    );
  });

  app.patch('/api/v1/admin/payout-requests/:id/approve', async (request) => {
    const { id } = request.params as { id: string };
    return payoutAdminService.approve(id);
  });

  app.patch('/api/v1/admin/payout-requests/:id/complete', async (request) => {
    const { id } = request.params as { id: string };
    return payoutAdminService.complete(id);
  });

  app.patch('/api/v1/admin/payout-requests/:id/reject', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { reason?: string };
    return payoutAdminService.reject(id, body.reason);
  });

  app.post('/api/v1/admin/payout-requests/:id/vietqr', async (request) => {
    const { id } = request.params as { id: string };
    return payoutAdminService.generateVietQR(id);
  });
}
