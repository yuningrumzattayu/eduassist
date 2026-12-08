const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { verifyToken } = require('../helpers/jwt');
const httpError = require('../helpers/httpError');

module.exports = async function authentication(request, _response, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(request.get('authorization') || '');
  if (!match) throw httpError(401, 'Token autentikasi tidak valid');
  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) throw httpError(401, 'Token autentikasi tidak valid');
    throw error;
  }
  if (typeof payload !== 'object' || !/^[1-9]\d*$/.test(payload.sub || '') ||
      Number(payload.sub) > 2147483647) {
    throw httpError(401, 'Token autentikasi tidak valid');
  }
  const user = await User.findByPk(payload.sub, { attributes: ['id', 'email', 'role'] });
  if (!user) throw httpError(401, 'Token autentikasi tidak valid');
  request.user = { id: user.id, email: user.email, role: user.role };
  return next();
};
