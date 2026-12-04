import { setRouteVisible } from '../map/routeLayer.js';

export function setupFilters({ map, state, onUpdateVehicles }) {
  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn, { map, state, onUpdateVehicles }));
  });
}

function applyFilter(btn, { map, state, onUpdateVehicles }) {
  document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.currentFilter = btn.dataset.filter;

  Object.values(state.routeLayers).forEach(layer => {
    const show = state.currentFilter === 'all' || state.currentFilter === layer.type;
    setRouteVisible(map, layer, show);
  });

  Object.values(state.vehicleMarkers).forEach(m => map.removeLayer(m));
  Object.values(state.vehicleMarkers).forEach(m => m.addTo(map));
  onUpdateVehicles();
}
