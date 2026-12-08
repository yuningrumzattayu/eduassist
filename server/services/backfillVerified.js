const { Op } = require('sequelize');
const { sequelize, Application, Assessment } = require('../models');
const { calculateScore } = require('./scoringService');

async function backfillVerified({ apply = false, ids } = {}) {
  const where = { status: 'VERIFIED' };
  if (ids) where.id = { [Op.in]: ids };
  const candidates = await Application.findAll({ where, attributes: ['id'], order: [['id', 'ASC']] });
  const result = { scanned: candidates.length, eligible: [], applied: [], skipped: [], failed: [] };
  for (const candidate of candidates) {
    try {
      const outcome = await sequelize.transaction(async transaction => {
        const application = await Application.findByPk(candidate.id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!application || application.status !== 'VERIFIED') return 'status changed';
        const existing = await Assessment.findOne({ where: { applicationId: application.id }, transaction });
        if (existing) return 'assessment already exists';
        const { priority, ...scores } = calculateScore(application);
        if (apply) {
          await Assessment.create({ applicationId: application.id, ...scores }, { transaction });
          await application.update({ status: 'ASSESSED' }, { transaction });
        }
        return apply ? 'applied' : 'eligible';
      });
      if (outcome === 'eligible') result.eligible.push(candidate.id);
      else if (outcome === 'applied') result.applied.push(candidate.id);
      else result.skipped.push({ id: candidate.id, reason: outcome });
    } catch (error) {
      result.failed.push({ id: candidate.id, reason: error.message });
    }
  }
  return result;
}
module.exports = { backfillVerified };
