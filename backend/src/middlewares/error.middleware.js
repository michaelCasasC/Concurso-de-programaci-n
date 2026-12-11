export function notFoundHandler(_request, response, _next) {
  response.status(404).json({
    success: false,
    message: "Ruta no encontrada",
  });
}

// Express reconoce el middleware de errores por sus cuatro argumentos.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _request, response, _next) {
  const status = error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) console.error(error);
  response.status(status).json({
    success: false,
    message: status < 500 ? error.message : "Error interno del servidor",
  });
}
