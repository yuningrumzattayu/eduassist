function notFoundHandler(request, _response, next) {
  const error = new Error(
    `Rute ${request.method} ${request.originalUrl} tidak ditemukan`,
  );
  error.statusCode = 404;

  return next(error);
}

module.exports = notFoundHandler;
