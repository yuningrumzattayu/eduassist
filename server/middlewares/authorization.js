const httpError = require('../helpers/httpError');

module.exports = function authorize(...roles) {
  return (request, _response, next) => {
    if (!request.user) return next(httpError(401, 'Autentikasi diperlukan'));
    if (!roles.includes(request.user.role)) return next(httpError(403, 'Akses ditolak'));
    return next();
  };
};
