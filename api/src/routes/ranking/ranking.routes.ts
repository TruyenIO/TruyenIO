import type { FastifyInstance } from 'fastify';
import { RankingService } from './ranking.service.js';

const rankingService = new RankingService();

export async function rankingRoutes(app: FastifyInstance) {
  app.get('/api/v1/ranking/top-rated', async () => {
    return rankingService.getTopRated();
  });

  app.get('/api/v1/ranking/most-viewed', async () => {
    return rankingService.getMostViewed();
  });

  app.get('/api/v1/ranking/most-followed', async () => {
    return rankingService.getMostFollowed();
  });
}
