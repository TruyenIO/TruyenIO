import type { FastifyInstance } from 'fastify';
import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { ValidationError } from '../../utils/errors.js';

const authService = new AuthService();

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/v1/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const user = await authService.register(parsed.data);
    return reply.status(201).send({ data: user });
  });

  app.post('/api/v1/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError(
      parsed.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
    );
    const result = await authService.login(parsed.data);
    return reply.send(result);
  });

  app.post('/api/v1/auth/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };
    if (!refreshToken) throw new ValidationError([{ field: 'refreshToken', message: 'Required' }]);
    const result = await authService.refresh(refreshToken);
    return reply.send(result);
  });

  app.post('/api/v1/auth/logout', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken: string };
    if (refreshToken) await authService.logout(refreshToken);
    return reply.status(204).send();
  });

  app.post('/api/v1/auth/verify-email', async (request, reply) => {
    const { token } = request.body as { token: string };
    if (!token) throw new ValidationError([{ field: 'token', message: 'Required' }]);
    const result = await authService.verifyEmail(token);
    return reply.send(result);
  });
}
