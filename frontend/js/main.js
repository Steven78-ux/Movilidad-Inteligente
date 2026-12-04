import { initMap } from './map/mapController.js';
import { renderRoute } from './map/routeLayer.js';
import { upsertVehicle } from './map/vehicleLayer.js';
import { setUserMarker, setNearestStopMarker, findNearestStop } from './map/userLayer.js';
import { renderEtaPanel } from './ui/etaPanel.js';
import { setupFilters } from './ui/filters.js';
import { setupSocket } from './socket.js';
import { loadRoutes } from './api.js';
import { state } from './state.js';

const etaPanelEl = () => document.querySelector('#etaPanel');

function renderPanel() {
  renderEtaPanel(etaPanelEl(), { nearestStop: state.nearestStop, vehicles: state.vehicles });
}

function setUserLocation(lat, lon) {
  state.userLocation = { lat, lon };
  setUserMarker(state.map, state, lat, lon);
  updateNearestStop();
}

function updateNearestStop() {
  if (!state.userLocation) return;
  const found = findNearestStop(state.userLocation, state.routes);
  if (!found) return;
  state.nearestStop = found.stop;
  setNearestStopMarker(state.map, state, found.stop, found.distance);
  renderPanel();
}

function updateVehicle(v) {
  state.vehicles[v.vehicleId] = v;
  const visible = state.currentFilter === 'all' || state.currentFilter === v.type;
  upsertVehicle(state.map, state.vehicleMarkers, v, visible);
  if (state.nearestStop) renderPanel();
}

function setupLocateButton() {
  document.querySelector('#locateBtn').addEventListener('click', () => {
    if (!navigator.geolocation) {
      window.alert('Tu navegador no soporta geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLocation(pos.coords.latitude, pos.coords.longitude);
        state.map.setView([pos.coords.latitude, pos.coords.longitude], 14);
      },
      err => window.alert(`No se pudo obtener tu ubicación: ${err.message}`)
    );
  });
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').catch(err => console.warn('[sw] no registrado', err));
}

async function init() {
  state.map = initMap('map', setUserLocation);

  state.routes = await loadRoutes();
  state.routes.forEach(route => renderRoute(state.map, route, state.routeLayers));

  setupFilters({
    map: state.map,
    state,
    onUpdateVehicles: () => Object.values(state.vehicles).forEach(updateVehicle),
  });
  setupLocateButton();

  setupSocket({
    onInit: list => list.forEach(updateVehicle),
    onTelemetry: updateVehicle,
    onConnect: () => console.log('[socket] conectado'),
    onDisconnect: () => console.warn('[socket] desconectado'),
  });

  registerSW();
}

init().catch(err => console.error('[main] error de inicio', err));
