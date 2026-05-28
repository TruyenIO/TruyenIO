import type { FastifyInstance } from 'fastify';
import { ReportService } from './report.service.js';
import { authenticate } from '../../middleware/auth.js';

const reportService = new ReportService();

export async function reportRoutes(app: FastifyInstance) {
  app.post('/api/v1/reports', { preHandler: [authenticate] }, async (request) => {
    const body = request.body as { reported_id: string; reason: string };
    return reportService.create(request.user!.userId, body.reported_id, body.reason);
  });

  app.get('/api/v1/admin/reports', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return reportService.list(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });

  app.post('/api/v1/admin/reports/:id/resolve', { preHandler: [authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    return reportService.resolve(id);
  });
}
