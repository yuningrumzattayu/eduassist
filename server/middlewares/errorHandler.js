function errorHandler(error, _request, response, _next) {
  const statusCode = error.statusCode || error.status || 500;
  const message =
    statusCode >= 500 ? 'Terjadi kesalahan pada server' : error.message;

  return response.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
