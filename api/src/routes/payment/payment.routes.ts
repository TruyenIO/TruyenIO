import type { FastifyInstance } from 'fastify';
import { PaymentService } from './payment.service.js';
import { authenticate } from '../../middleware/auth.js';
import { ValidationError } from '../../utils/errors.js';

const paymentService = new PaymentService();

export async function paymentRoutes(app: FastifyInstance) {
  app.post('/api/v1/payment/topup', { preHandler: [authenticate] }, async (request, reply) => {
    const { package_id } = request.body as { package_id: string };
    if (!package_id) throw new ValidationError([{ field: 'package_id', message: 'Required' }]);
    const result = await paymentService.createTopup(request.user!.userId, package_id);
    return reply.send(result);
  });

  app.get('/api/v1/payment/vnpay-callback', async (request) => {
    const result = await paymentService.handleCallback(request.query as Record<string, string>);
    // Redirect to frontend with result
    const status = result.code === '00' ? 'success' : 'failed';
    return { status, ...result };
  });

  app.post('/api/v1/payment/check-transaction', { preHandler: [authenticate] }, async (request) => {
    const { txn_ref } = request.body as { txn_ref: string };
    if (!txn_ref) throw new ValidationError([{ field: 'txn_ref', message: 'Required' }]);
    return paymentService.checkTransaction(txn_ref);
  });

  app.post('/api/v1/xu/purchase-chapter', { preHandler: [authenticate] }, async (request) => {
    const { chapter_id } = request.body as { chapter_id: string };
    if (!chapter_id) throw new ValidationError([{ field: 'chapter_id', message: 'Required' }]);
    return paymentService.purchaseChapter(request.user!.userId, chapter_id);
  });
}
