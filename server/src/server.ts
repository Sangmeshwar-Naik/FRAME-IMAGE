import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import imageRoutes from './routes/images.js';
import collectionRoutes from './routes/collections.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'FRAME API' }));
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/collections', collectionRoutes);
app.use(notFound);
app.use(errorHandler);

mongoose.connect(env.MONGODB_URI).then(() => {
  app.listen(env.PORT, () => console.log(`FRAME API listening on ${env.PORT}`));
}).catch(err => {
  console.error('MongoDB connection failed', err);
  process.exit(1);
});
