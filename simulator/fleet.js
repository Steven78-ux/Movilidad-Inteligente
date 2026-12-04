import { Vehicle } from './Vehicle.js';

export function createFleet(routes) {
  const metroRoute = routes.find(r => r.type === 'metro');
  const busRoute = routes.find(r => r.type === 'bus');

  return [
    new Vehicle('metro-1', metroRoute, 0, 1, 100),
    new Vehicle('metro-2', metroRoute, 2, 1, 100),
    new Vehicle('metro-3', metroRoute, 5, -1, 100),
    new Vehicle('bus-1', busRoute, 0, 1, 60),
    new Vehicle('bus-2', busRoute, 2, 1, 60),
    new Vehicle('bus-3', busRoute, 3, -1, 60),
  ];
}
