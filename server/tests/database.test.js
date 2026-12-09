const { ValidationError } = require('sequelize');
const { sequelize, User, Student, Application, Assessment, Document, Survey } = require('../models');
const config = require('../config/config');
const { verifyPassword } = require('../helpers/bcrypt');
const { randomUUID, randomInt } = require('node:crypto');
const fixtureId = randomUUID();

const account = { name: 'Siswa Uji', email: `fixture-${fixtureId}@integration.test`, password: 'Fixture2026!', role: 'STUDENT' };
const profile = { nisn: String(randomInt(1000000000, 2147483647)), className: 'X-A', address: 'Alamat sintetis' };
const submission = {
  academicYear: '2026/2027', monthlyIncome: 0, familyMembers: 3, dependents: 2,
  employmentStatus: 'INFORMAL', housingStatus: 'RENT',
};
const scores = { incomeScore: 40, dependentScore: 25, employmentScore: 20, housingScore: 15, totalScore: 100 };

describe('Validasi atribut model', () => {
  test.each([
    [User, { ...account, email: 'alamat-salah' }],
    [User, { ...account, role: 'TEACHER' }],
    [Student, { ...profile, userId: 1, nisn: '123456789A' }],
    [Application, { ...submission, studentId: 1, monthlyIncome: -1 }],
    [Application, { ...submission, studentId: 1, dependents: 3 }],
    [Application, { ...submission, studentId: 1, dependents: -1 }],
    [Application, { ...submission, studentId: 1, dependents: 0, familyMembers: 0 }],
    [Assessment, { ...scores, applicationId: 1, incomeScore: 41 }],
    [Assessment, { ...scores, applicationId: 1, dependentScore: 26 }],
    [Assessment, { ...scores, applicationId: 1, employmentScore: 21 }],
    [Assessment, { ...scores, applicationId: 1, housingScore: 16 }],
    [Assessment, { ...scores, applicationId: 1, totalScore: 99 }],
  ])('menolak data invalid untuk %p (kasus %#)', async (model, values) => {
    await expect(model.build(values).validate()).rejects.toBeInstanceOf(ValidationError);
  });
});

describe('Integritas PostgreSQL', () => {
  let transaction;
  let user;
  let student;
  let application;

  beforeAll(async () => {
    const [[{ database }]] = await sequelize.query('SELECT current_database() AS database');
    expect(database).toBe(config.test.database);
    expect(database).not.toBe(config.development.database);
  });

  beforeEach(async () => {
    transaction = await sequelize.transaction();
    user = await User.create(account, { transaction });
    student = await Student.create({ ...profile, userId: user.id }, { transaction });
    application = await Application.create({ ...submission, studentId: student.id }, { transaction });
  });
  afterEach(async () => { if (transaction) await transaction.rollback(); });
  afterAll(() => sequelize.close());

  test('akun menyimpan hash tepat sekali dan menggantinya saat password berubah', async () => {
    await user.reload({ transaction });
    const storedHash = user.password;
    expect(storedHash).not.toBe(account.password);
    expect(await verifyPassword(account.password, storedHash)).toBe(true);
    await user.update({ name: 'Nama baru' }, { transaction });
    expect(user.password).toBe(storedHash);
    await user.update({ password: 'PasswordBaru!' }, { transaction });
    await user.reload({ transaction });
    expect(await verifyPassword('PasswordBaru!', user.password)).toBe(true);
    expect(await verifyPassword(account.password, user.password)).toBe(false);
  });

  test('relasi siswa, dokumen, penilaian, survei, dan staf memakai FK yang sesuai', async () => {
    expect(application.status).toBe('SUBMITTED');
    const staff = await User.bulkCreate(['ASSESSOR', 'ADMIN', 'OPERATOR'].map(role => ({
      ...account, role, email: role.toLowerCase() + '-' + fixtureId + '@integration.test',
    })), { transaction });
    const [assessor, admin, operator] = staff;
    await application.update({ verifiedBy: operator.id, decidedBy: admin.id }, { transaction });
    await Document.create({ applicationId: application.id, documentType: 'SKTM', fileName: 'uji.pdf' }, { transaction });
    await Assessment.create({ ...scores, reviewedBy: assessor.id, applicationId: application.id }, { transaction });
    await Survey.create({ applicationId: application.id, surveyedBy: assessor.id, surveyDate: '2026-12-08',
      findings: 'Data uji', recommendation: 'NOT_RECOMMENDED' }, { transaction });
    const linked = await Application.findByPk(application.id, { transaction, include: [
      'verifier', 'decisionMaker', 'documents', { association: 'student', include: ['user'] },
      { association: 'assessment', include: ['reviewer'] }, { association: 'survey', include: ['surveyor'] },
    ] });
    expect(linked.student.user.id).toBe(user.id);
    expect(linked.student.nisn).toBe(profile.nisn);
    expect(linked.documents[0].filePath).toBeNull();
    expect(linked.verifier.id).toBe(operator.id);
    expect(linked.decisionMaker.id).toBe(admin.id);
    expect(linked.assessment.scoringVersion).toBe('1.0');
    expect(linked.assessment.reviewer.id).toBe(assessor.id);
    expect(linked.survey.surveyor.id).toBe(assessor.id);
  });

  test('save ulang setelah email duplikat tidak menggandakan hash', async () => {
    const retry = User.build(account);
    await expect(sequelize.transaction({ transaction }, savepoint =>
      retry.save({ transaction: savepoint }))).rejects.toMatchObject({ original: { code: '23505' } });
    retry.email = `retry-${fixtureId}@integration.test`;
    await retry.save({ transaction });
    expect(await verifyPassword(account.password, retry.password)).toBe(true);
  });

  test.each(['Assessment', 'Survey'])('hanya menerima satu %s per pengajuan', async name => {
    const model = name === 'Assessment' ? Assessment : Survey;
    const details = name === 'Assessment' ? scores : {
      surveyedBy: user.id, surveyDate: '2026-12-08', findings: 'Data uji', recommendation: 'RECOMMENDED',
    };
    const values = { ...details, applicationId: application.id };
    await model.create(values, { transaction });
    await expect(model.create(values, { transaction })).rejects.toMatchObject({ original: { code: '23505' } });
  });

  test.each([
    ['UPDATE users SET email = \'invalid\' WHERE id = :userId', '23514'],
    ['UPDATE users SET password = \'plaintext\' WHERE id = :userId', '23514'],
    ['UPDATE students SET nisn = \'123456789x\' WHERE id = :studentId', '23514'],
    ['UPDATE applications SET monthly_income = -1 WHERE id = :id', '23514'],
    ['UPDATE applications SET family_members = 0 WHERE id = :id', '23514'],
    ['UPDATE applications SET dependents = family_members WHERE id = :id', '23514'],
    ['UPDATE applications SET dependents = -1 WHERE id = :id', '23514'],
    ['UPDATE applications SET verified_by = -1 WHERE id = :id', '23503'],
    ['INSERT INTO applications (student_id,academic_year,monthly_income,family_members,dependents,employment_status,housing_status,created_at,updated_at) SELECT student_id,academic_year,monthly_income,family_members,dependents,employment_status,housing_status,now(),now() FROM applications WHERE id = :id', '23505'],
    ['INSERT INTO users (name,email,password,role,created_at,updated_at) SELECT name,email,password,role,now(),now() FROM users WHERE id = :userId', '23505'],
  ])('PostgreSQL menolak SQL invalid dengan SQLSTATE %s (%s)', async (sql, code) => {
    const replacements = { userId: user.id, studentId: student.id, id: application.id };
    await expect(sequelize.query(sql, { replacements, transaction })).rejects.toMatchObject({ original: { code } });
  });

  test.each([
    { ...scores, incomeScore: 41, totalScore: 101 }, { ...scores, totalScore: 99 },
    { ...scores, incomeScore: -1, totalScore: 59 },
  ])('constraint skor berlaku saat validasi ORM dilewati %#', async values => {
    await expect(Assessment.create({ ...values, applicationId: application.id }, { validate: false, transaction }))
      .rejects.toMatchObject({ original: { code: '23514' } });
  });
});
