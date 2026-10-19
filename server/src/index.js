import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { aiLimiter, apiLimiter } from './middleware/rateLimit.js';
import { verifyToken } from './middleware/verifyToken.js';
import aiRoutes from './routes/ai.js';
import healthRoutes from './routes/health.js';
import { AppError } from './utils/AppError.js';

const app = express();

// Render and similar hosts sit behind a proxy; this makes rate limiting see real client IPs.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, health checks) are allowed.
      if (!origin || config.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new AppError(403, 'CORS_BLOCKED', 'This website is not allowed to use the LearnMate server.'));
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);

app.use('/api/health', healthRoutes);
app.use('/api/ai', verifyToken, aiLimiter, aiRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`LearnMate server listening on http://localhost:${config.port}`);
  console.log(`Allowed origins: ${config.clientOrigins.join(', ')}`);
  console.log(`Gemini model: ${config.geminiModel}`);
});
