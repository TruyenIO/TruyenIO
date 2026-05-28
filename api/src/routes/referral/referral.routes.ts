import type { FastifyInstance } from 'fastify';
import { ReferralService } from './referral.service.js';
import { authenticate } from '../../middleware/auth.js';
import { ValidationError } from '../../utils/errors.js';

const referralService = new ReferralService();

export async function referralRoutes(app: FastifyInstance) {
  app.post('/api/v1/referral/code', { preHandler: [authenticate] }, async (request) => {
    return referralService.createReferral(request.user!.userId);
  });

  app.post('/api/v1/referral/claim', { preHandler: [authenticate] }, async (request) => {
    const { code } = request.body as { code: string };
    if (!code) throw new ValidationError([{ field: 'code', message: 'Required' }]);
    return referralService.claimReferral(request.user!.userId, code);
  });

  app.get('/api/v1/referral/info', { preHandler: [authenticate] }, async (request) => {
    return referralService.getReferralInfo(request.user!.userId);
  });
}
