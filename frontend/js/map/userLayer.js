import { haversine } from '/shared/geo.js';

export function findNearestStop(userLocation, routes) {
  let best = null;
  let bestDist = Infinity;

  routes.forEach(route => {
    route.stops.forEach(stop => {
      const d = haversine(userLocation, stop);
      if (d < bestDist) {
        bestDist = d;
        best = { ...stop, type: route.type, routeId: route.id, routeName: route.name };
      }
    });
  });

  return best ? { stop: best, distance: bestDist } : null;
}

export function setUserMarker(map, state, lat, lon) {
  const L = window.L;
  if (state.userMarker) map.removeLayer(state.userMarker);
  state.userMarker = L.circleMarker([lat, lon], {
    radius: 9, color: '#155724', fillColor: 'green', fillOpacity: 0.9, weight: 2,
  }).addTo(map).bindPopup('Tu ubicación');
}

export function setNearestStopMarker(map, state, stop, distance) {
  const L = window.L;
  if (state.nearestStopMarker) map.removeLayer(state.nearestStopMarker);

  const root = document.createElement('span');
  root.append(document.createTextNode('Parada más cercana: '));
  const name = document.createElement('b');
  name.textContent = stop.name;
  root.append(name, document.createTextNode(` (${Math.round(distance)} m)`));

  state.nearestStopMarker = L.circleMarker([stop.lat, stop.lon], {
    radius: 14, color: 'orange', fillColor: 'orange', fillOpacity: 0.35, weight: 3,
  }).addTo(map).bindPopup(root);
}
