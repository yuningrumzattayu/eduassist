const { DataTypes } = require('sequelize');

function required(type, options = {}) {
  return { type, allowNull: false, ...options };
}

function choice(values, options = {}) {
  return required(DataTypes.ENUM(...values), { validate: { isIn: [values] }, ...options });
}

function integerBetween(min, max) {
  return required(DataTypes.INTEGER, { validate: { isInt: true, min, max } });
}

module.exports = { required, choice, integerBetween };
