import type { FastifyInstance } from 'fastify';
import { EarningsService } from './earnings.service.js';
import { authenticate } from '../../middleware/auth.js';

const earningsService = new EarningsService();

export async function earningsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);

  app.get('/api/v1/author/earnings', async (request) => {
    return earningsService.getEarnings(request.user!.userId);
  });

  app.get('/api/v1/author/bank-account', async (request) => {
    return earningsService.getBankAccount(request.user!.userId);
  });

  app.patch('/api/v1/author/bank-account', async (request) => {
    const body = request.body as { account_number: string; account_holder: string; bank_name: string; bank_branch?: string };
    return earningsService.updateBankAccount(request.user!.userId, body);
  });

  app.post('/api/v1/author/payout-requests', async (request) => {
    const body = request.body as { amount: number };
    return earningsService.createPayoutRequest(request.user!.userId, body.amount);
  });

  app.get('/api/v1/author/payout-requests', async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return earningsService.listPayoutRequests(
      request.user!.userId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });
}
