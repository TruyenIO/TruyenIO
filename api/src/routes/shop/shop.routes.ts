import type { FastifyInstance } from 'fastify';
import { ShopService } from './shop.service.js';
import { authenticate } from '../../middleware/auth.js';
import { ValidationError } from '../../utils/errors.js';

const shopService = new ShopService();

export async function shopRoutes(app: FastifyInstance) {
  app.get('/api/v1/shop/borders', async () => {
    return shopService.listBorders();
  });

  app.get('/api/v1/shop/packages', async () => {
    return shopService.listPackages();
  });

  app.post('/api/v1/shop/buy-item', { preHandler: [authenticate] }, async (request) => {
    const { item_id, item_type } = request.body as { item_id: string; item_type: string };
    if (!item_id || !item_type) {
      throw new ValidationError([
        ...(!item_id ? [{ field: 'item_id', message: 'Required' }] : []),
        ...(!item_type ? [{ field: 'item_type', message: 'Required' }] : []),
      ]);
    }
    if (item_type === 'border') return shopService.buyBorder(request.user!.userId, item_id);
    throw new ValidationError([{ field: 'item_type', message: 'Unknown type' }]);
  });

  app.post('/api/v1/shop/equip-border', { preHandler: [authenticate] }, async (request) => {
    const { border_id } = request.body as { border_id: string };
    if (!border_id) throw new ValidationError([{ field: 'border_id', message: 'Required' }]);
    return shopService.equipBorder(request.user!.userId, border_id);
  });

  app.get('/api/v1/shop/my-borders', { preHandler: [authenticate] }, async (request) => {
    return shopService.getUserBorders(request.user!.userId);
  });
}
