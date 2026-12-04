import { transportFor } from '/shared/transports.js';

function vehiclePopup(v) {
  const root = document.createElement('span');
  const id = document.createElement('b');
  id.textContent = v.vehicleId;
  root.append(id, document.createElement('br'), document.createTextNode(String(v.type)));
  return root;
}

export function upsertVehicle(map, vehicleMarkers, v, visible) {
  const L = window.L;
  const transport = transportFor(v.type);
  const latlng = [v.lat, v.lon];

  if (vehicleMarkers[v.vehicleId]) {
    vehicleMarkers[v.vehicleId].setLatLng(latlng);
    vehicleMarkers[v.vehicleId].setOpacity(visible ? 1 : 0);
    return;
  }

  const marker = L.marker(latlng, {
    icon: L.divIcon({ html: transport.emoji, className: 'vehicle-icon', iconSize: [24, 24] }),
  }).addTo(map).bindPopup(vehiclePopup(v));
  vehicleMarkers[v.vehicleId] = marker;
}
