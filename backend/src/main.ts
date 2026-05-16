import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/database';
import {
  RATE_LIMIT_GLOBAL_MAX, RATE_LIMIT_GLOBAL_WINDOW_MS,
} from './config/constants';
import authRouter from './auth/auth.controller';
import kycRouter from './kyc/kyc.controller';
import tontineRouter from './tontine/tontine.controller';
import paiementRouter from './paiement/paiement.controller';
import notificationRouter from './notification/notification.controller';
import adminRouter from './admin/admin.controller';
import configRouter from './config/config.controller';
import { startPenaliteJob } from './jobs/penalite.job';
import { startLiberationJob } from './jobs/liberation.job';

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: [process.env.FRONTEND_URL!, process.env.ADMIN_URL!],
    credentials: true,
  },
});

// Socket.io — rooms par utilisateur
io.on('connection', (socket) => {
  socket.on('join', (userId: string) => {
    socket.join(`user:${userId}`);
  });
  socket.on('disconnect', () => {});
});

// Security headers
app.use(helmet());

// CORS strict
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      process.env.FRONTEND_URL!,
      process.env.ADMIN_URL!,
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173',
      'http://localhost:5174',
    ];
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Global rate limit: 100 req/15min
app.use(rateLimit({
  windowMs: RATE_LIMIT_GLOBAL_WINDOW_MS,
  max: RATE_LIMIT_GLOBAL_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de requêtes, réessayez plus tard.' },
}));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/kyc', kycRouter);
app.use('/api/tontines', tontineRouter);
app.use('/api/paiements', paiementRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/admin', adminRouter);
app.use('/api/config', configRouter);

// 404 handler
app.use((_req, res) => res.status(404).json({ message: 'Route non trouvée' }));

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  // Démarrer les cron jobs
  startPenaliteJob();
  startLiberationJob();
  httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start();

export default app;
