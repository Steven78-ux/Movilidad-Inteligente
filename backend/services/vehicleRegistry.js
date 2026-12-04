export function createVehicleRegistry() {
  const vehicles = new Map();

  return {
    set(vehicleId, telemetry) {
      vehicles.set(vehicleId, telemetry);
    },
    get(vehicleId) {
      return vehicles.get(vehicleId) ?? null;
    },
    getAll() {
      return [...vehicles.values()];
    },
    size() {
      return vehicles.size;
    },
  };
}
