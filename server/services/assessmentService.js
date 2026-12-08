const { QueryTypes } = require('sequelize');
const { sequelize, Assessment, Application } = require('../models');
const { get } = require('./applicationService');
const { priorityFor } = require('./scoringService');
const httpError = require('../helpers/httpError');

function withPriority(assessment) {
  const data = assessment.get({ plain: true });
  return { ...data, priority: priorityFor(data.totalScore) };
}

async function detail(id, user) {
  const application = await get(id, user);
  const assessment = await Assessment.findOne({ where: { applicationId: application.id } });
  if (!assessment) throw httpError(404, 'Penilaian tidak ditemukan');
  return withPriority(assessment);
}

async function recommend(id, user, input) {
  return sequelize.transaction(async transaction => {
    const application = await get(id, user, { transaction, lock: transaction.LOCK.UPDATE });
    if (application.status !== 'ASSESSED') throw httpError(409, 'Perubahan status tidak diizinkan');
    const assessment = await Assessment.findOne({ where: { applicationId: application.id }, transaction });
    if (!assessment) throw httpError(409, 'Penilaian tidak tersedia');
    await assessment.update({ reviewedBy: user.id, reviewedAt: new Date(), reviewNotes: input.reviewNotes }, { transaction });
    await application.update({ status: input.recommendation }, { transaction });
    return { applicationId: application.id, status: application.status, assessment: withPriority(assessment) };
  });
}

async function rankings({ academicYear, page, limit }) {
  const rows = await sequelize.query(`
    WITH ranked AS (
      SELECT a.id AS "assessmentId", ap.id AS "applicationId", ap.academic_year AS "academicYear",
        a.income_score AS "incomeScore", a.dependent_score AS "dependentScore",
        a.employment_score AS "employmentScore", a.housing_score AS "housingScore",
        a.total_score AS "totalScore", a.scoring_version AS "scoringVersion",
        s.nisn, s.class_name AS "className", u.name AS "studentName",
        RANK() OVER (ORDER BY a.total_score DESC) AS rank
      FROM assessments a
      JOIN applications ap ON ap.id = a.application_id
      JOIN students s ON s.id = ap.student_id
      JOIN users u ON u.id = s.user_id
      WHERE (:academicYear IS NULL OR ap.academic_year = :academicYear)
        AND a.income_score BETWEEN 0 AND 40 AND a.dependent_score BETWEEN 0 AND 25
        AND a.employment_score BETWEEN 0 AND 20 AND a.housing_score BETWEEN 0 AND 15
        AND a.total_score BETWEEN 0 AND 100
        AND a.total_score = a.income_score + a.dependent_score + a.employment_score + a.housing_score
    ), page_rows AS (
      SELECT * FROM ranked ORDER BY "totalScore" DESC, "applicationId" ASC LIMIT :limit OFFSET :offset
    )
    SELECT page_rows.*, totals.total
    FROM (SELECT COUNT(*) AS total FROM ranked) totals
    LEFT JOIN page_rows ON true
    ORDER BY page_rows."totalScore" DESC, page_rows."applicationId" ASC
  `, { type: QueryTypes.SELECT, replacements: { academicYear: academicYear || null, limit, offset: (page - 1) * limit } });
  return {
    rankings: rows.filter(row => row.assessmentId !== null)
      .map(({ total, rank, ...row }) => ({ ...row, rank: Number(rank), priority: priorityFor(row.totalScore) })),
    pagination: { page, limit, total: Number(rows[0].total) },
  };
}
module.exports = { detail, recommend, rankings };
