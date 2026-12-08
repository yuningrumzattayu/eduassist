const { QueryTypes } = require('sequelize');
const { sequelize, Application } = require('../models');

async function summary({ academicYear }) {
  const [row] = await sequelize.query(`
    WITH filtered AS (
      SELECT id, status FROM applications
      WHERE (:academicYear IS NULL OR academic_year = :academicYear)
    ), status_counts AS (
      SELECT status::text AS status, COUNT(*) AS count FROM filtered GROUP BY status
    )
    SELECT
      (SELECT COUNT(*) FROM students) AS "totalStudents",
      (SELECT COUNT(*) FROM filtered) AS "totalApplications",
      COALESCE((SELECT json_object_agg(status, count) FROM status_counts), '{}'::json) AS "statusCounts",
      (SELECT COUNT(*) FROM filtered f JOIN assessments a ON a.application_id = f.id) AS "totalAssessed",
      (SELECT COUNT(*) FROM filtered f JOIN surveys s ON s.application_id = f.id) AS "totalSurveys",
      (SELECT COUNT(*) FROM filtered WHERE status = 'APPROVED') AS "totalApproved",
      (SELECT COUNT(*) FROM filtered WHERE status = 'REJECTED') AS "totalRejected"
  `, { type: QueryTypes.SELECT, replacements: { academicYear: academicYear || null } });
  const statusCounts = Object.fromEntries(Application.rawAttributes.status.values.map(status => [
    status, Number(row.statusCounts[status] || 0),
  ]));
  return {
    totalStudents: Number(row.totalStudents),
    totalApplications: Number(row.totalApplications),
    statusCounts,
    totalAssessed: Number(row.totalAssessed),
    totalSurveys: Number(row.totalSurveys),
    totalApproved: Number(row.totalApproved),
    totalRejected: Number(row.totalRejected),
  };
}
module.exports = { summary };
