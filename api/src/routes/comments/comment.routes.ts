import type { FastifyInstance } from 'fastify';
import { CommentService } from './comment.service.js';
import { authenticate } from '../../middleware/auth.js';

const commentService = new CommentService();

export async function commentRoutes(app: FastifyInstance) {
  app.get('/api/v1/chapters/:chapterId/comments', async (request) => {
    const { chapterId } = request.params as { chapterId: string };
    const query = request.query as { page?: string; per_page?: string };
    return commentService.listByChapter(
      chapterId,
      parseInt(query.page || '1', 10),
      parseInt(query.per_page || '20', 10),
    );
  });

  app.post('/api/v1/chapters/:chapterId/comments', { preHandler: [authenticate] }, async (request) => {
    const { chapterId } = request.params as { chapterId: string };
    const body = request.body as { content: string; parent_id?: string };
    return commentService.create(request.user!.userId, chapterId, body.content, body.parent_id);
  });

  app.post('/api/v1/comments/:id/vote', { preHandler: [authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as { vote: number };
    return commentService.vote(request.user!.userId, id, body.vote);
  });

  app.delete('/api/v1/comments/:id', { preHandler: [authenticate] }, async (request) => {
    const { id } = request.params as { id: string };
    const isAdmin = request.user!.role === 'admin';
    return commentService.delete(request.user!.userId, id, isAdmin);
  });
}
