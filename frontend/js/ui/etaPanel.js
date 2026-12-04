import { haversine } from '/shared/geo.js';
import { transportFor } from '/shared/transports.js';

function formatEta(seconds) {
  if (!isFinite(seconds) || seconds < 0) return '—';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  return `${Math.round(seconds / 60)} min`;
}

function p(className, text) {
  const node = document.createElement('p');
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

export function renderEtaPanel(panel, { nearestStop, vehicles }) {
  panel.replaceChildren();

  if (!nearestStop) {
    panel.append(p('', 'Selecciona tu ubicación para ver los próximos arribos.'));
    return;
  }

  const h3 = document.createElement('h3');
  h3.textContent = nearestStop.name;
  panel.append(h3, p('route-name', nearestStop.routeName));

  const candidates = Object.values(vehicles)
    .filter(v => v.type === nearestStop.type && v.speed > 0)
    .map(v => {
      const distance = haversine(v, nearestStop);
      return { ...v, distance, etaSec: distance / v.speed };
    })
    .sort((a, b) => a.etaSec - b.etaSec)
    .slice(0, 3);

  if (candidates.length === 0) {
    panel.append(p('eta-muted', 'Sin unidades en circulación.'));
    return;
  }

  const h4 = document.createElement('h4');
  h4.textContent = 'Próximos arribos';
  panel.append(h4, buildList(candidates));
}

function buildList(candidates) {
  const ul = document.createElement('ul');
  for (const v of candidates) {
    const li = document.createElement('li');
    const left = document.createElement('span');
    const right = document.createElement('span');
    left.textContent = `${transportFor(v.type).emoji} ${v.vehicleId}`;
    right.className = 'eta-time';
    right.textContent = formatEta(v.etaSec);
    li.append(left, right);
    ul.append(li);
  }
  return ul;
}
