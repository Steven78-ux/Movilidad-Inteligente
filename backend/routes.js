export function registerRoutes(app, { routeRepo, telemetryService, vehicleRegistry }) {
  app.get('/api/routes', (req, res) => res.json(routeRepo.findAll()));

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, vehicles: vehicleRegistry.size(), uptime: process.uptime() });
  });

  app.post('/api/telemetry', (req, res) => {
    const { vehicleId, routeId, type, lat, lon, speed, direction } = req.body ?? {};
    if (!vehicleId || lat == null || lon == null) {
      return res.status(400).json({ error: 'Payload inválido' });
    }

    telemetryService.ingest({ vehicleId, routeId, type, lat, lon, speed, direction });
    res.json({ ok: true });
  });
}
