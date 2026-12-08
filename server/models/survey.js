const { required, choice } = require('../config/modelFields');

module.exports = (sequelize, DataTypes) => {
  const Survey = sequelize.define('Survey', {
    applicationId: required(DataTypes.INTEGER, { unique: true }),
    surveyedBy: required(DataTypes.INTEGER),
    surveyDate: required(DataTypes.DATEONLY),
    findings: required(DataTypes.TEXT),
    recommendation: choice(['RECOMMENDED', 'NOT_RECOMMENDED']),
  }, { tableName: 'surveys' });

  Survey.associate = ({ Application, User }) => {
    Survey.belongsTo(Application, { as: 'application', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
    Survey.belongsTo(User, { as: 'surveyor', foreignKey: 'surveyedBy', onDelete: 'RESTRICT' });
  };
  return Survey;
};
