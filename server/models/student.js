const { required } = require('../config/modelFields');

module.exports = (sequelize, DataTypes) => {
  const Student = sequelize.define('Student', {
    userId: required(DataTypes.INTEGER, { unique: true }),
    nisn: required(DataTypes.STRING(10), { unique: true, validate: { is: /^[0-9]{10}$/ } }),
    className: required(DataTypes.STRING),
    address: required(DataTypes.TEXT),
  }, { tableName: 'students' });

  Student.associate = ({ User, Application }) => {
    Student.belongsTo(User, { as: 'user', foreignKey: 'userId', onDelete: 'RESTRICT' });
    Student.hasMany(Application, { as: 'applications', foreignKey: 'studentId', onDelete: 'RESTRICT' });
  };
  return Student;
};
