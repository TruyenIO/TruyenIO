import type { FastifyInstance } from 'fastify';
import { ErrorReportService } from './error-report.service.js';
import { authenticate } from '../../middleware/auth.js';

const errorReportService = new ErrorReportService();

export async function errorReportRoutes(app: FastifyInstance) {
  app.post('/api/v1/chapters/:chapterId/error-reports', { preHandler: [authenticate] }, async (request) => {
    const { chapterId } = request.params as { chapterId: string };
    const body = request.body as { description: string };
    return errorReportService.create(request.user!.userId, chapterId, body.description);
  });

  app.get('/api/v1/admin/error-reports', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return errorReportService.list(
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });
}
