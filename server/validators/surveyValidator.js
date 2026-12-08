const { z } = require('zod');

const surveySchema = z.strictObject({
  surveyDate: z.iso.date(),
  findings: z.string().trim().min(1),
  recommendation: z.enum(['RECOMMENDED', 'NOT_RECOMMENDED']),
});
const decisionSchema = z.strictObject({
  decision: z.enum(['APPROVED', 'REJECTED']),
  decisionNotes: z.string().trim().min(1),
});
const dashboardSchema = z.strictObject({
  academicYear: z.string().trim().min(1).max(255).optional(),
});
module.exports = { surveySchema, decisionSchema, dashboardSchema };
