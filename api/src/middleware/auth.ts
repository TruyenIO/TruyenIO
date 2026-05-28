import type { FastifyRequest, FastifyReply } from 'fastify';
import { verifyAccessToken } from '../utils/jwt.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { userId: string; role: string; permissions: string[] };
  }
}

export async function authenticate(request: FastifyRequest, _reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new UnauthorizedError();

  try {
    const payload = verifyAccessToken(header.slice(7));
    request.user = { userId: payload.userId, role: payload.role, permissions: payload.permissions };
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

export function authorize(...roles: string[]) {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    if (!request.user) throw new UnauthorizedError();
    if (!roles.includes(request.user.role)) throw new ForbiddenError();
  };
}
