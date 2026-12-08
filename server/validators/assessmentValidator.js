const { z } = require('zod');
const recommendationSchema = z.strictObject({
  recommendation: z.enum(['RECOMMENDED', 'NOT_RECOMMENDED']),
  reviewNotes: z.string().trim().min(1),
});
const rankingsSchema = z.strictObject({
  academicYear: z.string().trim().min(1).max(255).optional(),
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
module.exports = { recommendationSchema, rankingsSchema };
