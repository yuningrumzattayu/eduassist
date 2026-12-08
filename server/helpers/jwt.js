const jwt = require('jsonwebtoken');

function secret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET belum dikonfigurasi');
  return process.env.JWT_SECRET;
}

function signToken(userId) {
  return jwt.sign({}, secret(), { subject: String(userId), algorithm: 'HS256', expiresIn: '1h' });
}

function verifyToken(token) {
  return jwt.verify(token, secret(), { algorithms: ['HS256'] });
}

module.exports = { signToken, verifyToken };
