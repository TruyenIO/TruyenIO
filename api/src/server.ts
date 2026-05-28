import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { config } from './config/index.js';
import { AppError } from './utils/errors.js';
import { authRoutes } from './routes/auth/auth.routes.js';
import { storyRoutes } from './routes/stories/story.routes.js';
import { chapterRoutes } from './routes/stories/chapter.routes.js';
import { walletRoutes } from './routes/wallet/wallet.routes.js';
import { paymentRoutes } from './routes/payment/payment.routes.js';
import { shopRoutes } from './routes/shop/shop.routes.js';
import { adminRoutes } from './routes/admin/admin.routes.js';
import { commentRoutes } from './routes/comments/comment.routes.js';
import { gamificationRoutes } from './routes/gamification/gamification.routes.js';
import { notificationRoutes } from './routes/notifications/notification.routes.js';
import { referralRoutes } from './routes/referral/referral.routes.js';
import { eventRoutes } from './routes/events/event.routes.js';
import { readingRoutes } from './routes/reading/reading.routes.js';
import { userRoutes } from './routes/users/user.routes.js';
import { passwordRoutes } from './routes/auth/password.routes.js';
import { uploadRoutes } from './routes/upload/upload.routes.js';
import { readingListRoutes } from './routes/reading-lists/reading-list.routes.js';
import { reportRoutes } from './routes/reports/report.routes.js';
import { errorReportRoutes } from './routes/error-reports/error-report.routes.js';
import { followRoutes } from './routes/follows/follow.routes.js';
import { ratingRoutes } from './routes/ratings/rating.routes.js';
import { earningsRoutes } from './routes/author/earnings.routes.js';
import { rankingRoutes } from './routes/ranking/ranking.routes.js';

const app = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { translateTime: 'HH:MM:ss Z', ignore: 'pid,hostname' },
    },
  },
});

app.setErrorHandler((error: unknown, request, reply) => {
  if (error instanceof AppError && error.isOperational) {
    return reply.status(error.statusCode).send({
      title: error.code,
      status: error.statusCode,
      detail: error.message,
      request_id: request.id,
    });
  }
  const err = error instanceof Error ? error : new Error(String(error));
  request.log.error({ error: err.message, stack: err.stack, request_id: request.id }, 'Unhandled error');
  return reply.status(500).send({
    title: 'Internal Error',
    status: 500,
    detail: 'An unexpected error occurred',
    request_id: request.id,
  });
});

async function start() {
  await app.register(cors, { origin: config.cors.origin, credentials: true });
  await app.register(helmet, { contentSecurityPolicy: false });

  await app.register(authRoutes);
  await app.register(storyRoutes);
  await app.register(chapterRoutes);
  await app.register(walletRoutes);
  await app.register(paymentRoutes);
  await app.register(shopRoutes);
  await app.register(adminRoutes);
  await app.register(commentRoutes);
  await app.register(gamificationRoutes);
  await app.register(notificationRoutes);
  await app.register(referralRoutes);
  await app.register(eventRoutes);
  await app.register(readingRoutes);
  await app.register(userRoutes);
  await app.register(passwordRoutes);
  await app.register(uploadRoutes);
  await app.register(readingListRoutes);
  await app.register(reportRoutes);
  await app.register(errorReportRoutes);
  await app.register(followRoutes);
  await app.register(ratingRoutes);
  await app.register(earningsRoutes);
  await app.register(rankingRoutes);

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));
  app.get('/ready', async () => {
    const checks = { server: { status: 'ok' } };
    return { status: 'ok', checks };
  });

  try {
    await app.listen({ port: config.port, host: '0.0.0.0' });
    app.log.info(`Server running on port ${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  app.log.info('SIGTERM received');
  await app.close();
  process.exit(0);
});

start();
