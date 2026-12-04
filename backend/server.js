import { fileURLToPath } from 'node:url';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { config } from './config.js';
import { registerRoutes } from './routes.js';
import { createRouteRepository } from './services/routeRepository.js';
import { createVehicleRegistry } from './services/vehicleRegistry.js';
import { createTelemetryService } from './services/telemetryService.js';
import { setupGateway } from './sockets/gateway.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.join(__dirname, '..', 'frontend');
const sharedDir = path.join(__dirname, '..', 'shared');

function corsWhitelist(origins) {
  return (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && origins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,x-telemetry-token');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  };
}

function buildApp() {
  const app = express();

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://unpkg.com'],
        styleSrc: ["'self'", 'https://unpkg.com', "'unsafe-inline'"],
        imgSrc: ["'self'", 'https://tile.openstreetmap.org', 'https://*.tile.openstreetmap.org', 'data:'],
        connectSrc: ["'self'", 'ws:', 'wss:'],
        fontSrc: ["'self'", 'https://unpkg.com'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  app.use(corsWhitelist(config.allowedOrigins));
  app.use(express.json({ limit: config.telemetryMaxBytes }));
  app.use(express.static(frontendDir));
  app.use('/shared', express.static(sharedDir));
  app.use('/api', rateLimit({ windowMs: 60_000, max: 600, standardHeaders: true, legacyHeaders: false }));

  return app;
}

function main() {
  const app = buildApp();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: config.allowedOrigins } });

  const routeRepo = createRouteRepository(config.routesDataPath);
  const vehicleRegistry = createVehicleRegistry();
  const gateway = setupGateway(io, { vehicleRegistry });
  const telemetryService = createTelemetryService({ registry: vehicleRegistry, emit: gateway.emit });

  registerRoutes(app, { routeRepo, telemetryService, vehicleRegistry });
  app.use(errorHandler);

  server.listen(config.port, () => {
    console.log(`[server] Backend en http://localhost:${config.port}`);
  });
}

main();
