const { sequelize } = require('../models');
const { backfillVerified } = require('../services/backfillVerified');

async function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--apply') || args.length > 1) {
    throw new Error('Gunakan tanpa argumen untuk preview atau --apply untuk menerapkan');
  }
  const result = await backfillVerified({ apply: args.includes('--apply') });
  console.log(JSON.stringify({ mode: args.includes('--apply') ? 'apply' : 'preview', ...result }, null, 2));
  if (result.failed.length) process.exitCode = 1;
}
main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => sequelize.close());
