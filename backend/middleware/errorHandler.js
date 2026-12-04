export function errorHandler(err, req, res, next) {
  const status = Number(err.status ?? err.statusCode ?? 500);
  const safeStatus = status >= 400 && status < 600 ? status : 500;

  console.error(`[errorHandler] ${err.name}: ${err.message}`);

  if (res.headersSent) return next(err);
  res.status(safeStatus).json({ error: safeStatus === 500 ? 'Error interno' : err.message });
}
