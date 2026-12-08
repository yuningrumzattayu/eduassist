const { UniqueConstraintError } = require('sequelize');
const { sequelize, Survey } = require('../models');
const { get } = require('./applicationService');
const { surveySchema } = require('../validators/surveyValidator');
const httpError = require('../helpers/httpError');

async function create(id, user, input) {
  try {
    return await sequelize.transaction(async transaction => {
      const application = await get(id, user, { transaction, lock: transaction.LOCK.UPDATE });
      if (application.status !== 'RECOMMENDED') throw httpError(409, 'Perubahan status tidak diizinkan');
      const existing = await Survey.findOne({ where: { applicationId: application.id }, transaction });
      if (existing) throw httpError(409, 'Hasil survei sudah tersedia');
      const survey = await Survey.create({ ...input, applicationId: application.id, surveyedBy: user.id }, { transaction });
      await application.update({ status: 'SURVEY_COMPLETED' }, { transaction });
      return survey;
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError && error.parent?.constraint === 'surveys_application_id_key') {
      throw httpError(409, 'Hasil survei sudah tersedia');
    }
    throw error;
  }
}

async function detail(id, user) {
  const application = await get(id, user);
  const survey = await Survey.findOne({ where: { applicationId: application.id } });
  if (!survey) throw httpError(404, 'Hasil survei tidak ditemukan');
  return survey;
}

async function decide(id, user, input) {
  return sequelize.transaction(async transaction => {
    const application = await get(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    if (application.status !== 'SURVEY_COMPLETED') throw httpError(409, 'Perubahan status tidak diizinkan');
    const survey = await Survey.findOne({
      where: { applicationId: application.id }, transaction, lock: transaction.LOCK.UPDATE,
    });
    const valid = survey && surveySchema.safeParse({
      surveyDate: survey.surveyDate, findings: survey.findings, recommendation: survey.recommendation,
    }).success;
    if (!valid) throw httpError(409, 'Hasil survei yang valid diperlukan');
    await application.update({
      status: input.decision, decisionNotes: input.decisionNotes,
      decidedBy: user.id, decidedAt: new Date(),
    }, { transaction });
    return application;
  });
}

module.exports = { create, detail, decide };
