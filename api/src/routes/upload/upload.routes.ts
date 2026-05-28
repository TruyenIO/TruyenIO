import type { FastifyInstance } from 'fastify';
import { UploadService } from './upload.service.js';
import { authenticate } from '../../middleware/auth.js';
import { ValidationError } from '../../utils/errors.js';

const uploadService = new UploadService();

export async function uploadRoutes(app: FastifyInstance) {
  app.post('/api/v1/upload/txt', { preHandler: [authenticate] }, async (request) => {
    const { story_slug, content } = request.body as { story_slug: string; content: string };

    if (!story_slug) throw new ValidationError([{ field: 'story_slug', message: 'Required' }]);
    if (!content) throw new ValidationError([{ field: 'content', message: 'Required' }]);
    if (typeof content !== 'string' || content.length > 50_000_000) {
      throw new ValidationError([{ field: 'content', message: 'Content must be a string under 50MB' }]);
    }

    return uploadService.uploadTxt(request.user!.userId, request.user!.role, story_slug, content);
  });
}
