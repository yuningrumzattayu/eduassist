const { z } = require('zod');
const httpError = require('../helpers/httpError');

const fields = {
  academicYear: z.string().trim().min(1).max(255),
  monthlyIncome: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  familyMembers: z.number().int().min(1).max(2147483647),
  dependents: z.number().int().min(0).max(2147483647),
  employmentStatus: z.enum(['UNEMPLOYED', 'INFORMAL', 'PERMANENT']),
  housingStatus: z.enum(['TEMPORARY', 'RENT', 'OWNED']),
  document: z.strictObject({ fileName: z.string().trim().min(1).max(255) }),
};
const createSchema = z.strictObject(fields);
const updateSchema = z.strictObject(fields).partial().refine(value => Object.keys(value).length > 0);
const reviseSchema = z.strictObject({ verificationNotes: z.string().trim().min(1) });
const listSchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  status: z.enum(['SUBMITTED', 'NEEDS_REVISION', 'VERIFIED', 'ASSESSED', 'RECOMMENDED', 'NOT_RECOMMENDED', 'SURVEY_COMPLETED', 'APPROVED', 'REJECTED']).optional(),
  academicYear: z.string().trim().min(1).max(255).optional(),
});
function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) throw httpError(400, 'Data permintaan tidak valid');
  return result.data;
}
module.exports = { createSchema, updateSchema, reviseSchema, listSchema, parse };
