const bcrypt = require('bcryptjs');

const saltRounds = 10;

async function hashPassword(password) {
  if (typeof password !== 'string' || !password.length || bcrypt.truncates(password)) {
    throw new Error('Password harus berisi 1 sampai 72 byte');
  }
  return bcrypt.hash(password, saltRounds);
}

async function verifyPassword(password, encodedPassword) {
  if (typeof password !== 'string' || bcrypt.truncates(password)) return false;
  return bcrypt.compare(password, encodedPassword);
}

module.exports = { hashPassword, verifyPassword };
