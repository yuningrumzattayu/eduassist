const { z } = require('zod');

module.exports = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).refine(value => Buffer.byteLength(value, 'utf8') <= 72),
});
