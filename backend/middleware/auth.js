import crypto from 'node:crypto';

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireTelemetryAuth(expectedToken) {
  return (req, res, next) => {
    const provided = req.get('x-telemetry-token') ?? '';
    if (expectedToken === '' || !safeEqual(provided, expectedToken)) {
      return res.status(401).json({ error: 'No autorizado' });
    }
    next();
  };
}
