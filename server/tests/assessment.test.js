const request = require('supertest');
const app = require('../app');
const { sequelize, User, Student, Application, Document, Assessment } = require('../models');
const config = require('../config/config');
const { signToken } = require('../helpers/jwt');
const scoring = require('../services/scoringService');
const { backfillVerified } = require('../services/backfillVerified');
const { randomUUID, randomInt } = require('node:crypto');
const fixtureId = randomUUID();
const fixtureYear = year => `${year}-${fixtureId}`;
const nisnBase = randomInt(100000000, 999999999);

const users = [];
const students = [];
const ids = [];
let tokens;
const auth = token => ({ Authorization: 'Bearer ' + token });
const economics = { monthlyIncome: 1500000, familyMembers: 5, dependents: 3, employmentStatus: 'INFORMAL', housingStatus: 'RENT' };

beforeAll(async () => {
  process.env.JWT_SECRET = 'phase-five-test-secret';
  const [[{ database }]] = await sequelize.query('SELECT current_database() AS database');
  expect(database).toBe(config.test.database);
  expect(database).not.toBe(config.development.database);
  for (const [i, role] of ['STUDENT','OPERATOR','ASSESSOR','ADMIN'].entries()) {
    const user = await User.create({ name: 'Scoring Test ' + i, email: 'score-' + fixtureId + '-' + i + '@integration.test', password: 'TestPassword123!', role });
    users.push(user);
    if (role === 'STUDENT') students.push(await Student.create({ userId: user.id, nisn: String(nisnBase) + '0', className: 'X A', address: 'Alamat uji' }));
  }
  tokens = Object.fromEntries(users.map(user => [user.role, signToken(user.id)]));
});
afterAll(async () => {
  await Assessment.destroy({ where: { applicationId: ids } });
  await Document.destroy({ where: { applicationId: ids } });
  await Application.destroy({ where: { id: ids } });
  for (const student of students) await student.destroy();
  for (const user of users) await user.destroy();
  await sequelize.close();
});
async function makeApplication(year, status = 'SUBMITTED', values = {}) {
  const application = await Application.create({ ...economics, ...values, studentId: students[0].id, academicYear: fixtureYear(year), status });
  ids.push(application.id);
  await Document.create({ applicationId: application.id, documentType: 'SKTM', fileName: 'sktm.pdf' });
  return application;
}
test('verifikasi menghitung penilaian atomik dan mencegah duplikat', async () => {
  const application = await makeApplication('2080/2081');
  const response = await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR));
  expect(response.status).toBe(200);
  expect(response.body.data.application.status).toBe('ASSESSED');
  expect(await Assessment.count({ where: { applicationId: application.id } })).toBe(1);
  expect((await Assessment.findOne({ where: { applicationId: application.id } })).totalScore).toBe(85);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR))).status).toBe(409);
});
test('kegagalan scoring dan penyimpanan assessment rollback verifikasi', async () => {
  const application = await makeApplication('2081/2082');
  const fail = jest.spyOn(scoring, 'calculateScore').mockImplementation(() => { throw new Error('scoring failed'); });
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR))).status).toBe(500);
  fail.mockRestore();
  const saveFail = jest.spyOn(Assessment, 'create').mockRejectedValue(new Error('save failed'));
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR))).status).toBe(500);
  saveFail.mockRestore();
  await application.reload();
  expect(application.status).toBe('SUBMITTED');
  expect(application.verifiedBy).toBeNull();
  expect(await Assessment.count({ where: { applicationId: application.id } })).toBe(0);
});
test('assessment yang sudah ada tidak ditimpa', async () => {
  const application = await makeApplication('2082/2083');
  await Assessment.create({ applicationId: application.id, incomeScore: 40, dependentScore: 20, employmentScore: 15, housingScore: 10, totalScore: 85 });
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR))).status).toBe(409);
  expect((await application.reload()).status).toBe('SUBMITTED');
});
test('ranking seri sebelum pagination, filter, dan izin', async () => {
  const academicYear = fixtureYear('2083/2084');
  const data = [
    { incomeScore: 40, dependentScore: 25, employmentScore: 20, housingScore: 15, totalScore: 100 },
    { incomeScore: 40, dependentScore: 20, employmentScore: 15, housingScore: 10, totalScore: 85 },
    { incomeScore: 40, dependentScore: 20, employmentScore: 15, housingScore: 10, totalScore: 85 },
    { incomeScore: 20, dependentScore: 5, employmentScore: 5, housingScore: 5, totalScore: 35 },
  ];
  // Unique student/year constraint requires distinct students for the same year.
  for (let i = 0; i < data.length; i++) {
    const user = await User.create({ name: 'Rank ' + i, email: 'rank-' + fixtureId + '-' + i + '@integration.test', password: 'TestPass123!', role: 'STUDENT' });
    users.push(user);
    const student = await Student.create({ userId: user.id, nisn: String(nisnBase) + (i + 1), className: 'X', address: 'Uji' });
    students.push(student);
    const application = await Application.create({ ...economics, studentId: student.id, academicYear, status: 'ASSESSED' });
    ids.push(application.id);
    await Assessment.create({ applicationId: application.id, ...data[i] });
  }
  const path = '/api/v1/assessments/rankings';
  const first = await request(app).get(path).query({ academicYear, page: 1, limit: 2 }).set(auth(tokens.ASSESSOR));
  const second = await request(app).get(path).query({ academicYear, page: 2, limit: 2 }).set(auth(tokens.ADMIN));
  expect(first.status).toBe(200);
  expect(second.status).toBe(200);
  expect([...first.body.data.rankings, ...second.body.data.rankings].map(row => row.rank)).toEqual([1,2,2,4]);
  expect(first.body.data.pagination.total).toBe(4);
  expect((await request(app).get(path).set(auth(tokens.STUDENT))).status).toBe(403);
  expect((await request(app).get(path).set(auth(tokens.OPERATOR))).status).toBe(403);
  const beyond = await request(app).get(path).query({ academicYear, page: 9 }).set(auth(tokens.ADMIN));
  expect(beyond.body.data.pagination.total).toBe(4);
  expect(JSON.stringify(first.body)).not.toContain('password');
});
test('detail dan rekomendasi hanya tersedia untuk role dan status yang sesuai', async () => {
  const application = await makeApplication('2084/2085');
  await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(tokens.OPERATOR));
  const url = '/api/v1/applications/' + application.id;
  expect((await request(app).get(url + '/assessment').set(auth(tokens.STUDENT))).status).toBe(403);
  const detail = await request(app).get(url + '/assessment').set(auth(tokens.ADMIN));
  expect(detail.body.data.assessment.priority).toBe('HIGH');
  expect((await request(app).patch(url + '/recommendation').set(auth(tokens.ADMIN)).send({ recommendation: 'RECOMMENDED', reviewNotes: 'Catatan' })).status).toBe(403);
  expect((await request(app).patch(url + '/recommendation').set(auth(tokens.ASSESSOR)).send({ recommendation: 'RECOMMENDED', reviewNotes: ' ' })).status).toBe(400);
  const response = await request(app).patch(url + '/recommendation').set(auth(tokens.ASSESSOR)).send({ recommendation: 'NOT_RECOMMENDED', reviewNotes: 'Perlu pertimbangan' });
  expect(response.status).toBe(200);
  expect(response.body.data.status).toBe('NOT_RECOMMENDED');
  expect(response.body.data.assessment.reviewedBy).toBe(users[2].id);
  expect(response.body.data.assessment.reviewedAt).toBeTruthy();
  expect((await request(app).patch(url + '/recommendation').set(auth(tokens.ASSESSOR)).send({ recommendation: 'RECOMMENDED', reviewNotes: 'Catatan' })).status).toBe(409);
});
test('backfill preview dan penerapan idempotent pada test', async () => {
  const application = await makeApplication('2085/2086', 'VERIFIED');
  const preview = await backfillVerified({ ids: [application.id] });
  expect(preview.eligible).toContain(application.id);
  expect((await application.reload()).status).toBe('VERIFIED');
  const applied = await backfillVerified({ apply: true, ids: [application.id] });
  expect(applied.applied).toContain(application.id);
  expect((await application.reload()).status).toBe('ASSESSED');
  const again = await backfillVerified({ apply: true, ids: [application.id] });
  expect(again.applied).not.toContain(application.id);
  expect(await Assessment.count({ where: { applicationId: application.id } })).toBe(1);
});
