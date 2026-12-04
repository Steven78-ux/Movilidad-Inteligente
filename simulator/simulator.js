import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';

import { createFleet } from './fleet.js';
import { postTelemetry } from './client.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const routesPath = path.join(__dirname, '..', 'backend', 'data', 'routes.json');
const routes = JSON.parse(readFileSync(routesPath, 'utf8'));

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000/api/telemetry';
const TICK_MS = 1000;

const fleet = createFleet(routes);
const timer = setInterval(tick, TICK_MS);

async function tick() {
  const dtSec = TICK_MS / 1000;
  const telemetries = [];

  for (const v of fleet) {
    v.update(dtSec);
    telemetries.push(v.getTelemetry());
  }

  await Promise.all(telemetries.map(t => postTelemetry(BACKEND_URL, t)));
}

function shutdown() {
  clearInterval(timer);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

console.log(`[simulator] Iniciado. Enviando telemetría cada ${TICK_MS}ms a ${BACKEND_URL}`);
