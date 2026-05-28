import type { FastifyInstance } from 'fastify';
import { WalletService } from './wallet.service.js';
import { authenticate } from '../../middleware/auth.js';

const walletService = new WalletService();

export async function walletRoutes(app: FastifyInstance) {
  app.get('/api/v1/xu/wallet', { preHandler: [authenticate] }, async (request) => {
    return walletService.getWallet(request.user!.userId);
  });

  app.get('/api/v1/xu/transactions', { preHandler: [authenticate] }, async (request) => {
    const query = request.query as { page?: string; per_page?: string };
    return walletService.getTransactions(
      request.user!.userId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });

  app.post('/api/v1/xu/exchange', { preHandler: [authenticate] }, async (request) => {
    return walletService.exchangeSilverToGold(request.user!.userId);
  });
}
