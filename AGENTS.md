# AGENTS.md — Reglas del proyecto Movilidad Inteligente

## Rol del agente
Eres un ingeniero senior full-stack. Trabajas en pasos pequeños y verificables.
No rompes la demo. Si algo no está claro, preguntas antes de asumir.

## Contexto
PWA de movilidad urbana para Maracaibo. Stack: Node.js 20, Express, Socket.io,
Leaflet, Vanilla JS. Sin frameworks de frontend. Sin base de datos (estado en
memoria). Dos rutas: Metro Línea 1 y Ruta Superficial Av. Bella Vista.

Archivos actuales:
- backend/server.js
- backend/data/routes.json
- simulator/simulator.js
- frontend/index.html
- frontend/app.js
- frontend/styles.css
- frontend/manifest.json
- frontend/sw.js

## Restricciones no negociables

### Seguridad
- POST /api/telemetry exige header `x-telemetry-token` comparado con
  `process.env.TELEMETRY_TOKEN` usando comparación de tiempo constante.
- Si NODE_ENV=production y falta TELEMETRY_TOKEN, el server NO arranca.
- Validar payload: vehicleId (1-32 alfanumérico), routeId existente,
  lat entre 10.0 y 11.0, lon entre -72.0 y -71.0, speed 0-30,
  direction 1 o -1. Fuera de rango → 400.
- Body máximo 2 KB.
- Rate limit: 1 mensaje por vehicleId cada 500 ms.
- CORS con whitelist desde `ALLOWED_ORIGINS`.
- helmet con CSP que permita solo 'self', unpkg.com, tile.openstreetmap.org.
- Frontend: NUNCA innerHTML con datos del backend. Usar textContent o
  createElement.
- No hardcodear secretos. Usar .env + .env.example.

### Arquitectura (SOLID, Open/Closed)
- server.js solo arranca. Lógica en services/ y shared/.
- Inyección de dependencias: pasar registry, routeRepo, config como parámetros.
- Patrón Strategy para transportes: `{ metro: {...}, bus: {...} }`.
  Añadir un tipo nuevo = añadir entrada, no tocar código existente.
- Patrón Repository para rutas.
- Funciones puras en shared/: haversine, computeEta, walkTime, pickBestStop.
  Deben poder importarse en backend, frontend y tests.

### Calidad
- JavaScript moderno. JSDoc typedefs en shared/types.js.
- Funciones ≤ 40 líneas. Archivos ≤ 300 líneas.
- Manejo de errores explícito. Sin catch vacíos.
- Logs con prefijo [módulo]. Sin loggear tokens ni PII.

### Anti-dependencias
- NO frameworks de frontend (React, Vue).
- NO base de datos (Postgres, Redis, Mongo).
- NO TypeScript build step.
- Dependencias permitidas: helmet, express-rate-limit, dotenv.
  Cualquier otra se justifica antes de añadir.

## Estructura objetivo

mobility-app/
├── package.json
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── README.md
├── AGENTS.md
├── shared/
│   ├── types.js
│   ├── geo.js
│   ├── routeMath.js
│   ├── eta.js
│   ├── walk.js
│   └── bestStop.js
├── backend/
│   ├── server.js
│   ├── config.js
│   ├── routes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── services/
│   │   ├── routeRepository.js
│   │   ├── vehicleRegistry.js
│   │   └── telemetryService.js
│   ├── sockets/
│   │   └── gateway.js
│   └── data/routes.json
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── manifest.json
│   ├── sw.js
│   ├── icons/
│   └── js/
│       ├── main.js
│       ├── state.js
│       ├── api.js
│       ├── socket.js
│       ├── map/
│       │   ├── mapController.js
│       │   ├── routeLayer.js
│       │   ├── vehicleLayer.js
│       │   └── userLayer.js
│       └── ui/
│           ├── etaPanel.js
│           ├── bestStopPanel.js
│           ├── filters.js
│           ├── stopDetail.js
│           └── statusBadge.js
└── simulator/
    ├── simulator.js
    ├── Vehicle.js
    ├── fleet.js
    └── client.js

## Fases de trabajo

### FASE 0 — Fundaciones (sin cambio visible)
1. Crear estructura de carpetas.
2. Mover lógica actual a los nuevos archivos sin cambiar comportamiento.
3. shared/types.js con typedefs.
4. shared/geo.js con haversine y bearing.
5. backend/config.js validando env vars.
6. dotenv + .env.example.
7. helmet + express-rate-limit.
Verificación: la demo funciona igual que antes.

### FASE 1 — Fixes críticos
1. Velocidades realistas (metro ≤ 18 m/s, bus ≤ 10 m/s) y variables (±30%).
2. getTelemetry incluye segmentStart, segmentEnd, progress, direction.
3. precomputeRoute: añade seq y dist acumulada a cada stop.
4. computeEta honesto (ver fórmulas abajo).
5. Panel muestra incertidumbre "M–M+2 min" si velocidad < 4 o eta > 10 min.
6. TTL 15s en vehicleRegistry + evento vehicle_offline.
7. Auth token + validación + rate limit en telemetría.
8. Service Worker: network-first para HTML/JS/CSS propios,
   cache-first solo para tiles y unpkg. Bump CACHE a v2.

### FASE 2a — Interactividad core
1. walkTimeSec(user, stop) = haversine / 1.4. UI muestra minutos caminando.
   Círculo de 800m alrededor del usuario.
2. pickBestStop: para cada stop a ≤10 min caminando, calcular etaSec y
   descartar vehículos que no alcanzas (eta < walk + 30s). Ordenar por
   boardAt = now + etaSec. Mostrar top 3. Botón "Ver ruta a pie" con deep
   link a Google Maps.
3. statusBadge: verde < 5s, amarillo 5-15s, rojo > 15s sin datos.

### FASE 2b — Mapa vivo (bonus)
1. Filtro por ruta específica combinado con filtro por tipo.
2. Trayectoria: trail de 15 puntos + flecha rotada por bearing.
3. Panel de detalle al clic en parada.
4. Responsive móvil + panel colapsable.

### FASE 3 — Deploy
1. Dockerfile + docker-compose.yml (backend + simulator).
2. Iconos PWA 192 y 512 + manifest completo.
3. README: arquitectura, cómo levantar, lógica ETA, lógica parada cercana,
   lógica best stop, limitaciones.
4. Deploy en Render/Railway con HTTPS.

## Fórmulas canónicas

haversine(a, b):
  R = 6371000
  dLat = (b.lat - a.lat) * PI/180
  dLon = (b.lon - a.lon) * PI/180
  h = sin(dLat/2)^2 + cos(a.lat*PI/180)*cos(b.lat*PI/180)*sin(dLon/2)^2
  return 2*R*asin(sqrt(h))

bearing(a, b):
  y = sin(dLon) * cos(b.lat)
  x = cos(a.lat)*sin(b.lat) - sin(a.lat)*cos(b.lat)*cos(dLon)
  return atan2(y, x) * 180/PI

walkTimeSec(user, stop) = haversine(user, stop) / 1.4

computeEta(vehicle, stop, route):
  - Si dirección incorrecta o ya pasó el stop → null
  - vDist = stops[v.segmentStart].dist + v.progress * |segStart−segEnd|
  - stopDist = stops[stop.seq].dist
  - remaining = direction===1 ? stopDist−vDist : vDist−stopDist
  - if remaining < 30 && v.speed === 0 → { etaSec: 0, label: 'Ahora' }
  - inters = direction===1 ? stop.seq − v.segmentStart − 1
                           : v.segmentStart − stop.seq − 1
  - dwellSec = max(0, inters) * 20
  - etaSec = remaining / max(v.speed, 1) + dwellSec
  - confidence = (v.speed > 4 && etaSec < 600) ? 'high' : 'low'
  - return { etaSec, confidence }

pickBestStop(user, routes, vehicles, { maxWalkSec=600, boardBufferSec=30 }):
  candidates = []
  for route, for stop:
    walkSec = walkTimeSec(user, stop)
    if walkSec > maxWalkSec: continue
    for v in vehicles where v.routeId === route.id:
      etaRes = computeEta(v, stop, route)
      if null: continue
      if etaRes.etaSec < walkSec + boardBufferSec: continue
      waitSec = max(0, etaRes.etaSec - walkSec)
      candidates.push({ stop, route, vehicle: v, walkSec,
                        etaSec: etaRes.etaSec, waitSec,
                        boardAtMs: now + etaSec*1000 })
  sort by boardAtMs
  return { best: candidates[0] || null, top3: candidates.slice(0,3) }

## Criterios de aceptación

### Fase 0
- [ ] npm start + npm run simulator funcionan igual que antes.
- [ ] Estructura de carpetas coincide.
- [ ] GET /api/routes y /api/health responden.

### Fase 1
- [ ] Metro ≤ 18 m/s, bus ≤ 10 m/s.
- [ ] Matar simulador → vehículos desaparecen en ≤ 15s.
- [ ] POST sin token → 401. Coords fuera → 400. Payload > 2KB → 413.
- [ ] Vehículo alejándose NO aparece en panel ETA.
- [ ] Vehículo detenido en stop → "Ahora".
- [ ] Cambiar CACHE en sw.js fuerza recarga.

### Fase 2a
- [ ] Clic en mapa → panel dice "camina X min, espera Y min (total Z)".
- [ ] Botón "Ver ruta a pie" abre Google Maps.
- [ ] Badge verde → rojo al matar simulador.
- [ ] Círculo de 800m alrededor del usuario.

### Fase 2b
- [ ] DevTools 375px: panel arriba, colapsable, mapa usable.
- [ ] Flecha del vehículo rota según dirección.
- [ ] Trail visible.
- [ ] Clic en parada abre detalle.

### Fase 3
- [ ] docker compose up funciona desde cero.
- [ ] README completo.
- [ ] Lighthouse PWA ≥ 90.
- [ ] URL pública con HTTPS y WebSocket estable.

## Anti-patrones prohibidos
- innerHTML con datos dinámicos.
- Lógica de negocio en server.js o main.js.
- `if (route.type === 'metro')` esparcido. Usar Strategy.
- setInterval sin clearInterval.
- Cadenas mágicas de puertos, tokens, URLs. Usar config.js.
- catch vacíos.
- console.log de tokens o PII.
- eval, new Function, document.write.
- Migrar a TypeScript, React o DB.

## Forma de trabajo
- Una fase por chat. No mezclar.
- Commits atómicos por sub-paso.
- Mostrar diff antes de commit.
- Si algo no está claro, preguntar, no asumir.
- Si se detecta bug no listado, reportar pero NO arreglar sin preguntar.