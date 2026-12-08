const { required, choice } = require('../config/modelFields');
const { hashPassword } = require('../helpers/bcrypt');

// A failed INSERT can be retried with the same instance and its already-hashed value.
const generatedHashes = new WeakMap();

async function hashChangedPassword(user, options) {
  if (!user.changed('password') || (options.fields && !options.fields.includes('password'))) return;
  if (generatedHashes.get(user) === user.password) return;
  user.password = await hashPassword(user.password);
  generatedHashes.set(user, user.password);
}

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    name: required(DataTypes.STRING),
    email: required(DataTypes.STRING, {
      unique: true,
      validate: { isEmail: true },
      set(value) {
        this.setDataValue('email', typeof value === 'string' ? value.trim().toLowerCase() : value);
      },
    }),
    password: required(DataTypes.STRING, { validate: { notEmpty: true } }),
    role: choice(['STUDENT', 'OPERATOR', 'ASSESSOR', 'ADMIN']),
  }, {
    tableName: 'users',
    hooks: {
      beforeSave: hashChangedPassword,
      async beforeBulkCreate(users, options) {
        if (!options.individualHooks) {
          for (const user of users) await hashChangedPassword(user, options);
        }
      },
    },
  });

  User.associate = ({ Student, Application, Assessment, Survey }) => {
    User.hasOne(Student, { as: 'student', foreignKey: 'userId', onDelete: 'RESTRICT' });
    User.hasMany(Application, { as: 'verifiedApplications', foreignKey: 'verifiedBy', onDelete: 'RESTRICT' });
    User.hasMany(Application, { as: 'decidedApplications', foreignKey: 'decidedBy', onDelete: 'RESTRICT' });
    User.hasMany(Assessment, { as: 'reviewedAssessments', foreignKey: 'reviewedBy', onDelete: 'RESTRICT' });
    User.hasMany(Survey, { as: 'conductedSurveys', foreignKey: 'surveyedBy', onDelete: 'RESTRICT' });
  };
  return User;
};
