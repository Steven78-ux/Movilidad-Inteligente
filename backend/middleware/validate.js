const VEHICLE_ID_RE = /^[A-Za-z0-9]{1,32}$/;
const LAT_MIN = 10.0;
const LAT_MAX = 11.0;
const LON_MIN = -72.0;
const LON_MAX = -71.0;
const SPEED_MIN = 0;
const SPEED_MAX = 30;

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function createValidateTelemetry(routeRepo) {
  return (req, res, next) => {
    const errors = validateTelemetry(req.body, routeRepo);
    if (errors.length > 0) return res.status(400).json({ error: 'Payload inválido', details: errors });
    next();
  };
}

export function validateTelemetry(body, routeRepo) {
  const errors = [];
  if (body == null || typeof body !== 'object') return ['body'];

  if (typeof body.vehicleId !== 'string' || !VEHICLE_ID_RE.test(body.vehicleId)) errors.push('vehicleId');
  if (typeof body.routeId !== 'string' || !routeRepo.findById(body.routeId)) errors.push('routeId');
  if (!isNumber(body.lat) || body.lat < LAT_MIN || body.lat > LAT_MAX) errors.push('lat');
  if (!isNumber(body.lon) || body.lon < LON_MIN || body.lon > LON_MAX) errors.push('lon');
  if (!isNumber(body.speed) || body.speed < SPEED_MIN || body.speed > SPEED_MAX) errors.push('speed');
  if (body.direction !== 1 && body.direction !== -1) errors.push('direction');

  return errors;
}
