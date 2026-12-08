const { required, choice } = require('../config/modelFields');

const statuses = ['SUBMITTED', 'NEEDS_REVISION', 'VERIFIED', 'ASSESSED', 'RECOMMENDED',
  'NOT_RECOMMENDED', 'SURVEY_COMPLETED', 'APPROVED', 'REJECTED'];

module.exports = (sequelize, DataTypes) => {
  const Application = sequelize.define('Application', {
    studentId: required(DataTypes.INTEGER),
    academicYear: required(DataTypes.STRING),
    monthlyIncome: required(DataTypes.BIGINT, { validate: { isInt: true, min: 0 } }),
    familyMembers: required(DataTypes.INTEGER, { validate: { isInt: true, min: 1 } }),
    dependents: required(DataTypes.INTEGER, { validate: { isInt: true, min: 0 } }),
    employmentStatus: choice(['UNEMPLOYED', 'INFORMAL', 'PERMANENT']),
    housingStatus: choice(['TEMPORARY', 'RENT', 'OWNED']),
    status: choice(statuses, { defaultValue: 'SUBMITTED' }),
    verifiedBy: DataTypes.INTEGER,
    verificationNotes: DataTypes.TEXT,
    verifiedAt: DataTypes.DATE,
    decidedBy: DataTypes.INTEGER,
    decisionNotes: DataTypes.TEXT,
    decidedAt: DataTypes.DATE,
  }, {
    tableName: 'applications',
    indexes: [{ name: 'applications_student_year_unique', unique: true, fields: ['student_id', 'academic_year'] }],
    validate: {
      dependentsWithinHousehold() {
        if (Number(this.dependents) >= Number(this.familyMembers)) {
          throw new Error('Jumlah tanggungan harus lebih kecil dari jumlah anggota keluarga');
        }
      },
    },
  });

  Application.associate = ({ Student, User, Document, Assessment, Survey }) => {
    Application.belongsTo(Student, { as: 'student', foreignKey: 'studentId', onDelete: 'RESTRICT' });
    Application.belongsTo(User, { as: 'verifier', foreignKey: 'verifiedBy', onDelete: 'RESTRICT' });
    Application.belongsTo(User, { as: 'decisionMaker', foreignKey: 'decidedBy', onDelete: 'RESTRICT' });
    Application.hasMany(Document, { as: 'documents', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
    Application.hasOne(Assessment, { as: 'assessment', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
    Application.hasOne(Survey, { as: 'survey', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
  };
  return Application;
};
