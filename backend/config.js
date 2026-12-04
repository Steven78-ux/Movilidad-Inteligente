import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PORT = 3000;
const DEFAULT_TELEMETRY_MAX_BYTES = 2048;

function parsePort(raw) {
  if (raw == null || raw === '') return DEFAULT_PORT;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`[config] PORT inválido: ${raw}`);
  }
  return port;
}

function parseBool(raw, fallback) {
  if (raw == null || raw === '') return fallback;
  return raw === 'true' || raw === '1';
}

function parseOrigins(raw, port) {
  if (raw == null || raw === '') return [`http://localhost:${port}`];
  return raw.split(',').map(o => o.trim()).filter(Boolean);
}

function parsePositiveInt(raw, fallback) {
  if (raw == null || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`[config] Valor entero positivo inválido: ${raw}`);
  }
  return value;
}

function loadConfig(env) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const isProduction = nodeEnv === 'production';
  const port = parsePort(env.PORT);
  const telemetryToken = env.TELEMETRY_TOKEN ?? '';

  if (isProduction && telemetryToken === '') {
    throw new Error('[config] NODE_ENV=production requiere TELEMETRY_TOKEN. El servidor no arranca.');
  }

  return Object.freeze({
    port,
    nodeEnv,
    isProduction,
    telemetryToken,
    allowedOrigins: parseOrigins(env.ALLOWED_ORIGINS, port),
    socketAuth: parseBool(env.SOCKET_AUTH, false),
    telemetryMaxBytes: parsePositiveInt(env.TELEMETRY_MAX_BYTES, DEFAULT_TELEMETRY_MAX_BYTES),
    routesDataPath: path.join(__dirname, 'data', 'routes.json'),
  });
}

export const config = loadConfig(process.env);
