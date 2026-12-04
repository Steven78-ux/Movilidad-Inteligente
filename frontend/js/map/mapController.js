export function initMap(elementId, onUserLocation) {
  const L = window.L;
  const map = L.map(elementId).setView([10.6450, -71.6200], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  map.on('click', e => onUserLocation(e.latlng.lat, e.latlng.lng));
  return map;
}
