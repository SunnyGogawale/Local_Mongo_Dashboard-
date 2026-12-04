
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

import { authenticate } from './middleware/security.js';
import managementRoutes from './routes/management.js';
import { mongoManager } from './services/mongoManager.js';

import monitoringRoutes from './routes/monitoring.js';
import {
  collectPerformance
} from './services/monitoringRuntime.js';

const PORT = Number(process.env.PORT || 5001);
const ORIGINS = (process.env.FRONTEND_ORIGIN ||
  'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32
) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

const app = express();
app.disable('x-powered-by');

app.use(helmet());
app.use(cors({
  origin: ORIGINS,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Authorization', 'Content-Type']
}));

app.use(express.json({ limit: '16kb' }));

app.use(rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.use('/api', monitoringRoutes);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', authenticate);
app.use('/api', managementRoutes);

app.get('/api/servers/snapshot', async (req, res, next) => {
  try {
    res.json(await mongoManager.snapshot());
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(
    'API error:',
    error.name,
    req.method,
    req.path
  );

  res.status(error.status || 500).json({
    error: error.status
      ? error.message
      : 'Internal server error'
  });
});

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: ORIGINS }
});

io.use((socket, next) => {
  try {
    const payload = jwt.verify(
      socket.handshake.auth?.token,
      process.env.JWT_SECRET,
      {
        algorithms: ['HS256'],
        issuer: 'mongopulse',
        audience: 'mongopulse-api'
      }
    );

    if (!payload.sub || !['viewer', 'operator', 'admin']
      .includes(payload.role)) {
      throw new Error('Invalid role');
    }

    socket.data.user = payload;
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});

let polling = false;

async function broadcast() {
  if (polling) return;
  polling = true;

  try {
    const [snapshot, performance] =
      await Promise.all([
        mongoManager.snapshot(),
        collectPerformance()
      ]);

    io.emit('monitor:snapshot', snapshot);
    io.emit('monitor:performance', performance);
  } catch (error) {
    console.error(
      'Monitoring broadcast failed:',
      error.name
    );
  } finally {
    polling = false;
  }
}

io.on('connection', async socket => {
  socket.emit(
    'monitor:snapshot',
    await mongoManager.snapshot()
  );
});

const interval = setInterval(
  broadcast,
  Math.max(
    2000,
    Number(process.env.POLL_INTERVAL_MS) || 5000
  )
);

const configured = JSON.parse(
  process.env.MONGO_SERVERS || '[]'
);

for (const server of configured) {
  mongoManager.register(server, 'configuration');
  mongoManager.connect(server.id).catch(() => {});
}

httpServer.listen(PORT, '127.0.0.1', () => {
  console.log(`MongoPulse API on http://127.0.0.1:${PORT}`);
});

async function shutdown() {
  clearInterval(interval);
  await mongoManager.shutdown();
  io.close();
  httpServer.close();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
