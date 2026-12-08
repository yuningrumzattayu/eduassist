const { required, integerBetween } = require('../config/modelFields');

const maxScore = { income: 40, dependent: 25, employment: 20, housing: 15, total: 100 };

module.exports = (sequelize, DataTypes) => {
  const Assessment = sequelize.define('Assessment', {
    applicationId: required(DataTypes.INTEGER, { unique: true }),
    incomeScore: integerBetween(0, maxScore.income),
    dependentScore: integerBetween(0, maxScore.dependent),
    employmentScore: integerBetween(0, maxScore.employment),
    housingScore: integerBetween(0, maxScore.housing),
    totalScore: integerBetween(0, maxScore.total),
    scoringVersion: required(DataTypes.STRING, { defaultValue: '1.0' }),
    reviewedBy: DataTypes.INTEGER,
    reviewNotes: DataTypes.TEXT,
    reviewedAt: DataTypes.DATE,
  }, {
    tableName: 'assessments',
    validate: {
      totalMatchesComponents() {
        const values = [this.incomeScore, this.dependentScore, this.employmentScore, this.housingScore];
        if (values.every(value => value != null) && this.totalScore != null &&
            Number(this.totalScore) !== values.reduce((sum, score) => sum + Number(score), 0)) {
          throw new Error('Total skor harus sesuai dengan jumlah skor komponen');
        }
      },
    },
  });

  Assessment.associate = ({ Application, User }) => {
    Assessment.belongsTo(Application, { as: 'application', foreignKey: 'applicationId', onDelete: 'RESTRICT' });
    Assessment.belongsTo(User, { as: 'reviewer', foreignKey: 'reviewedBy', onDelete: 'RESTRICT' });
  };
  return Assessment;
};
