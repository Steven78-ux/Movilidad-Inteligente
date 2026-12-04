import { transportFor } from '/shared/transports.js';

function stopPopup(transport, route, stop) {
  const root = document.createElement('span');
  const name = document.createElement('b');
  name.textContent = stop.name;
  root.append(name, document.createElement('br'), document.createTextNode(`${transport.label} · ${route.name}`));
  return root;
}

export function renderRoute(map, route, routeLayers) {
  const L = window.L;
  const transport = transportFor(route.type);

  const polyline = L.polyline(
    route.stops.map(s => [s.lat, s.lon]),
    { color: transport.color, weight: 4, opacity: 0.7, dashArray: transport.dashArray }
  ).addTo(map);

  const stopMarkers = route.stops.map(stop =>
    L.circleMarker([stop.lat, stop.lon], {
      radius: 6, color: transport.color, fillColor: transport.color, fillOpacity: 0.9, weight: 2,
    })
      .bindPopup(stopPopup(transport, route, stop))
      .addTo(map)
  );

  routeLayers[route.id] = { polyline, stopMarkers, type: route.type };
}

export function setRouteVisible(map, layer, visible) {
  if (visible) {
    layer.polyline.addTo(map);
    layer.stopMarkers.forEach(m => m.addTo(map));
  } else {
    map.removeLayer(layer.polyline);
    layer.stopMarkers.forEach(m => map.removeLayer(m));
  }
}
