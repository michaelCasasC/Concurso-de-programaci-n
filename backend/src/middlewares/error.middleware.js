export function notFoundHandler(_request, response, _next) {
  response.status(404).json({
    success: false,
    message: "Ruta no encontrada",
  });
}

// Express reconoce el middleware de errores por sus cuatro argumentos.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, _request, response, _next) {
  console.error(error);
  response.status(error.status || 500).json({
    success: false,
    message:
      error.status && error.status < 500
        ? error.message
        : "Error interno del servidor",
  });
}
