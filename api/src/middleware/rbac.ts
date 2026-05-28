import type { FastifyRequest, FastifyReply } from 'fastify';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

export function requirePermission(permission: string) {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    if (!request.user) throw new UnauthorizedError();
    if (!request.user.permissions.includes(permission)) throw new ForbiddenError();
  };
}
