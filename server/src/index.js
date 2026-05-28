/**
 * index.js
 * Express server entry point with Socket.IO for the
 * Adaptive Airport Baggage Flow Optimization System.
 */

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';

import SimulationEngine from './simulation/SimulationEngine.js';
import createSimulationRouter from './routes/simulation.js';
import createAnalyticsRouter from './routes/analytics.js';
import setupSocketHandler from './websocket/socketHandler.js';

// ─── Configuration ──────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// ─── Express app ────────────────────────────────────────────────────

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors({
  origin: [CLIENT_ORIGIN, 'http://localhost:3000', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());

// ─── Socket.IO ──────────────────────────────────────────────────────

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: [CLIENT_ORIGIN, 'http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// ─── Simulation engine ─────────────────────────────────────────────

const engine = new SimulationEngine();

// Initialize with default medium airport
engine.initialize({ size: 'medium', trafficIntensity: 0.5 });

// ─── Routes ─────────────────────────────────────────────────────────

app.use('/api/simulation', createSimulationRouter(engine));
app.use('/api/analytics', createAnalyticsRouter(engine));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    tick: engine.tick,
    running: engine.running,
  });
});

// ─── Socket.IO handler ─────────────────────────────────────────────

setupSocketHandler(io, engine);

// ─── Start server ───────────────────────────────────────────────────

httpServer.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────────────────────────┐
  │  Airport Baggage Flow Optimization Server               │
  │                                                         │
  │  REST API:    http://localhost:${PORT}/api                 │
  │  Socket.IO:   http://localhost:${PORT}                     │
  │  Health:      http://localhost:${PORT}/api/health           │
  │                                                         │
  │  CORS origin: ${CLIENT_ORIGIN}                     │
  └─────────────────────────────────────────────────────────┘
  `);
});

export default app;
