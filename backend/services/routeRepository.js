import fs from 'node:fs';

export function createRouteRepository(dataPath) {
  const raw = fs.readFileSync(dataPath, 'utf8');
  const routes = JSON.parse(raw);

  return {
    findAll() {
      return routes;
    },
    findById(id) {
      return routes.find(route => route.id === id) ?? null;
    },
    findByType(type) {
      return routes.find(route => route.type === type) ?? null;
    },
  };
}
