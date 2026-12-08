const { required } = require('../config/modelFields');

module.exports = (sequelize, DataTypes) => {
  const Document = sequelize.define('Document', {
    applicationId: required(DataTypes.INTEGER),
    documentType: required(DataTypes.STRING),
    fileName: required(DataTypes.STRING),
    filePath: DataTypes.STRING,
  }, { tableName: 'documents' });

  Document.associate = ({ Application }) => {
    Document.belongsTo(Application, { as: 'application', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
  };
  return Document;
};
