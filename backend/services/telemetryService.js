export function createTelemetryService({ registry, emit }) {
  return {
    ingest(input) {
      const telemetry = {
        vehicleId: input.vehicleId,
        routeId: input.routeId,
        type: input.type,
        lat: input.lat,
        lon: input.lon,
        speed: input.speed || 0,
        direction: input.direction || 1,
        timestamp: Date.now(),
      };

      registry.set(telemetry.vehicleId, telemetry);
      emit('telemetry', telemetry);
      return telemetry;
    },
  };
}
