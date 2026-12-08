const { Op, UniqueConstraintError } = require('sequelize');
const { sequelize, Student, Application, Document, Assessment } = require('../models');
const scoringService = require('./scoringService');
const httpError = require('../helpers/httpError');

const studentInclude = { association: 'student', attributes: ['id', 'nisn', 'className', 'address'], include: [{ association: 'user', attributes: ['id', 'name', 'email'] }] };
const includes = [studentInclude, { association: 'documents' }];

async function studentFor(userId, transaction) {
  const student = await Student.findOne({ where: { userId }, transaction });
  if (!student) throw httpError(404, 'Profil siswa tidak ditemukan');
  return student;
}
function validHousehold(data) {
  if (Number(data.dependents) >= Number(data.familyMembers)) throw httpError(400, 'Jumlah tanggungan harus lebih kecil dari jumlah anggota keluarga');
}
function idValue(id) {
  if (!/^[1-9][0-9]*$/.test(id) || Number(id) > 2147483647) throw httpError(400, 'ID pengajuan tidak valid');
  return Number(id);
}
async function get(id, user, options = {}) {
  const application = await Application.findByPk(idValue(id), { ...options });
  if (!application) throw httpError(404, 'Pengajuan tidak ditemukan');
  if (user.role === 'STUDENT') {
    const student = await studentFor(user.id, options.transaction);
    if (student.id !== application.studentId) throw httpError(403, 'Akses ditolak');
  }
  return application;
}
function conflict(error) {
  if (error instanceof UniqueConstraintError && error.parent?.constraint === 'applications_student_year_unique') {
    throw httpError(409, 'Pengajuan pada tahun ajaran ini sudah ada');
  }
  throw error;
}
async function create(user, data) {
  validHousehold(data);
  const student = await studentFor(user.id);
  const { document, ...fields } = data;
  try {
    const id = await sequelize.transaction(async transaction => {
      const application = await Application.create({ ...fields, studentId: student.id }, { transaction });
      await Document.create({ applicationId: application.id, documentType: 'SKTM', fileName: document.fileName }, { transaction });
      return application.id;
    });
    return get(String(id), user, { include: includes });
  } catch (error) { return conflict(error); }
}
async function change(id, user, action, data = {}) {
  try {
    await sequelize.transaction(async transaction => {
      const application = await get(id, user, { transaction, lock: transaction.LOCK.UPDATE });
      const expected = ['update', 'resubmit'].includes(action) ? 'NEEDS_REVISION' : 'SUBMITTED';
      if (application.status !== expected) throw httpError(409, 'Perubahan status tidak diizinkan');
      if (action === 'update') {
        const { document, ...fields } = data;
        validHousehold({ ...application.get({ plain: true }), ...fields });
        await application.update(fields, { transaction });
        if (document) {
          const existing = await Document.findOne({ where: { applicationId: application.id, documentType: 'SKTM' }, transaction, order: [['id', 'ASC']] });
          if (existing) await existing.update({ fileName: document.fileName, filePath: null }, { transaction });
          else await Document.create({ applicationId: application.id, documentType: 'SKTM', fileName: document.fileName }, { transaction });
        }
      } else if (action === 'resubmit') {
        await application.update({ status: 'SUBMITTED' }, { transaction });
      } else {
        if (action === 'verify') {
          validHousehold(application);
          const doc = await Document.findOne({ where: { applicationId: application.id, documentType: 'SKTM' }, transaction });
          if (!doc || !doc.fileName.trim()) throw httpError(400, 'Dokumen SKTM wajib tersedia');
          const required = ['academicYear', 'monthlyIncome', 'familyMembers', 'dependents', 'employmentStatus', 'housingStatus'];
          if (required.some(key => application[key] == null || String(application[key]).trim() === '')) throw httpError(400, 'Data pengajuan belum lengkap');
          const existing = await Assessment.findOne({ where: { applicationId: application.id }, transaction });
          if (existing) throw httpError(409, 'Penilaian sudah tersedia');
          const { priority, ...scores } = scoringService.calculateScore(application);
          await Assessment.create({ applicationId: application.id, ...scores }, { transaction });
        }
        await application.update({
          status: action === 'verify' ? 'ASSESSED' : 'NEEDS_REVISION',
          verifiedBy: user.id, verifiedAt: new Date(),
          verificationNotes: action === 'revise' ? data.verificationNotes : null,
        }, { transaction });
      }
    });
    return get(id, user, { include: includes });
  } catch (error) { return conflict(error); }
}
async function list(user, query) {
  const where = {};
  if (user.role === 'STUDENT') where.studentId = (await studentFor(user.id)).id;
  if (query.status) where.status = query.status;
  if (query.academicYear) where.academicYear = query.academicYear;
  const student = { ...studentInclude, required: true, include: studentInclude.include.map(item => ({ ...item })) };
  if (query.search) {
    const escaped = query.search.replace(/[\\%_]/g, '\\$&');
    where[Op.or] = [
      { '$student.nisn$': { [Op.iLike]: '%' + escaped + '%' } },
      { '$student.user.name$': { [Op.iLike]: '%' + escaped + '%' } },
    ];
    student.include[0].required = true;
  }
  const result = await Application.findAndCountAll({
    where, include: [student], limit: query.limit, offset: (query.page - 1) * query.limit,
    order: [['id', 'DESC']], distinct: true, subQuery: false,
  });
  return { applications: result.rows, pagination: { page: query.page, limit: query.limit, total: result.count } };
}
module.exports = { studentFor, get, create, change, list, includes };
