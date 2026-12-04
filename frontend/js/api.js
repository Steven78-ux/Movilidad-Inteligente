export async function loadRoutes() {
  const resp = await fetch('/api/routes');
  if (!resp.ok) throw new Error(`[api] /api/routes respondió ${resp.status}`);
  return resp.json();
}
