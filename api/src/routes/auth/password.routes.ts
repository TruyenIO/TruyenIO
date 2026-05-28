import type { FastifyInstance } from 'fastify';
import { PasswordService } from './password.service.js';
import { ValidationError } from '../../utils/errors.js';

const passwordService = new PasswordService();

export async function passwordRoutes(app: FastifyInstance) {
  app.post('/api/v1/auth/forgot-password', async (request, reply) => {
    const { email } = request.body as { email: string };
    if (!email) throw new ValidationError([{ field: 'email', message: 'Required' }]);
    const result = await passwordService.requestReset(email);
    return reply.send(result);
  });

  app.post('/api/v1/auth/reset-password', async (request, reply) => {
    const { token, new_password } = request.body as { token: string; new_password: string };
    if (!token) throw new ValidationError([{ field: 'token', message: 'Required' }]);
    if (!new_password || new_password.length < 6) throw new ValidationError([{ field: 'new_password', message: 'At least 6 characters' }]);
    const result = await passwordService.resetPassword(token, new_password);
    return reply.send(result);
  });
}
