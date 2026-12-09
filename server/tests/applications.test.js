const request = require('supertest');
const app = require('../app');
const { sequelize, User, Student, Application, Document, Assessment } = require('../models');
const config = require('../config/config');
const { signToken } = require('../helpers/jwt');
const { randomUUID, randomInt } = require('node:crypto');
const fixtureId = randomUUID();
const fixtureYear = year => `${year}-${fixtureId}`;
const nisnBase = randomInt(100000000, 999999999);

const users = [];
const students = [];
const applicationIds = [];
let studentToken, otherToken, operatorToken, adminToken, assessorToken;
const input = { academicYear: fixtureYear('2090/2091'), monthlyIncome: 1200000, familyMembers: 4, dependents: 2,
  employmentStatus: 'INFORMAL', housingStatus: 'RENT', document: { fileName: 'sktm.pdf' } };
const auth = token => ({ Authorization: 'Bearer ' + token });

beforeAll(async () => {
  process.env.JWT_SECRET = 'phase-four-test-secret';
  const [[{ database }]] = await sequelize.query('SELECT current_database() AS database');
  expect(database).toBe(config.test.database);
  expect(database).not.toBe(config.development.database);
  for (const [index, role] of ['STUDENT', 'STUDENT', 'OPERATOR', 'ADMIN', 'ASSESSOR'].entries()) {
    const user = await User.create({ name: 'Phase Four ' + fixtureId + ' ' + index, email: 'phase4-' + fixtureId + '-' + index + '@integration.test', password: 'TestPass123!', role });
    users.push(user);
    if (role === 'STUDENT') students.push(await Student.create({ userId: user.id, nisn: String(nisnBase) + index, className: 'X A', address: 'Alamat uji' }));
  }
  [studentToken, otherToken, operatorToken, adminToken, assessorToken] = users.map(user => signToken(user.id));
});

afterAll(async () => {
  if (applicationIds.length) {
    await Assessment.destroy({ where: { applicationId: applicationIds } });
    await Document.destroy({ where: { applicationId: applicationIds } });
    await Application.destroy({ where: { id: applicationIds } });
  }
  for (const student of students) await student.destroy();
  for (const user of users) await user.destroy();
  await sequelize.close();
});

test('pengajuan, daftar, revisi, perbaikan, resubmit, dan verifikasi', async () => {
  const created = await request(app).post('/api/v1/applications').set(auth(studentToken)).send(input);
  expect(created.status).toBe(201);
  const application = created.body.data.application;
  applicationIds.push(application.id);
  expect(application.status).toBe('SUBMITTED');
  expect(application.documents[0].documentType).toBe('SKTM');
  expect(JSON.stringify(application)).not.toContain('password');

  expect((await request(app).post('/api/v1/applications').set(auth(studentToken)).send(input)).status).toBe(409);
  expect((await request(app).get('/api/v1/applications/' + application.id).set(auth(otherToken))).status).toBe(403);
  expect((await request(app).patch('/api/v1/applications/' + application.id).set(auth(otherToken)).send({ monthlyIncome: 2 })).status).toBe(403);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/resubmit').set(auth(otherToken))).status).toBe(403);
  expect((await request(app).patch('/api/v1/applications/' + application.id).set(auth(studentToken)).send({ monthlyIncome: 2 })).status).toBe(409);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(studentToken))).status).toBe(403);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/revise').set(auth(operatorToken)).send({ verificationNotes: '' })).status).toBe(400);

  const listed = await request(app).get('/api/v1/applications').query({ search: 'Phase Four ' + fixtureId, status: 'SUBMITTED', academicYear: input.academicYear, limit: 1 }).set(auth(operatorToken));
  expect(listed.status).toBe(200);
  expect(listed.body.data.pagination.total).toBe(1);
  expect(listed.body.data.applications[0].id).toBe(application.id);
  expect((await request(app).get('/api/v1/applications').set(auth(otherToken))).body.data.pagination.total).toBe(0);
  for (const token of [operatorToken, adminToken, assessorToken]) expect((await request(app).get('/api/v1/applications/' + application.id).set(auth(token))).status).toBe(200);
  expect((await request(app).get('/api/v1/students/me').set(auth(studentToken))).body.data.student.id).toBe(students[0].id);
  expect((await request(app).get('/api/v1/students').set(auth(adminToken))).status).toBe(200);
  expect((await request(app).get('/api/v1/students').set(auth(studentToken))).status).toBe(403);

  const revised = await request(app).patch('/api/v1/applications/' + application.id + '/revise').set(auth(operatorToken)).send({ verificationNotes: 'Perbaiki dokumen' });
  expect(revised.status).toBe(200);
  expect(revised.body.data.application.status).toBe('NEEDS_REVISION');
  expect(revised.body.data.application.verifiedBy).toBe(users[2].id);
  const updated = await request(app).patch('/api/v1/applications/' + application.id).set(auth(studentToken)).send({ monthlyIncome: 900000, document: { fileName: 'baru.pdf' } });
  expect(updated.status).toBe(200);
  expect(updated.body.data.application.documents[0].fileName).toBe('baru.pdf');
  expect((await request(app).patch('/api/v1/applications/' + application.id).set(auth(studentToken)).send({ status: 'APPROVED', decidedBy: users[3].id })).status).toBe(400);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/resubmit').set(auth(studentToken))).body.data.application.status).toBe('SUBMITTED');
  const verified = await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(operatorToken));
  expect(verified.status).toBe(200);
  expect(verified.body.data.application.status).toBe('ASSESSED');
  expect(verified.body.data.application.verifiedBy).toBe(users[2].id);
  expect(verified.body.data.application.verifiedAt).toBeTruthy();
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(operatorToken))).status).toBe(409);
});

test('menolak input invalid, mass assignment, dan SKTM kosong', async () => {
  for (const payload of [{ ...input, dependents: 4 }, { ...input, status: 'VERIFIED' }, { ...input, document: undefined }]) {
    expect((await request(app).post('/api/v1/applications').set(auth(otherToken)).send(payload)).status).toBe(400);
  }
});

test('verifikasi menolak pengajuan tanpa SKTM', async () => {
  const application = await Application.create({ ...input, academicYear: fixtureYear('2091/2092'), studentId: students[1].id });
  applicationIds.push(application.id);
  expect((await request(app).patch('/api/v1/applications/' + application.id + '/verify').set(auth(operatorToken))).status).toBe(400);
  expect((await application.reload()).status).toBe('SUBMITTED');
});

test('dua verifikasi bersamaan hanya memproses satu transisi', async () => {
  const response = await request(app).post('/api/v1/applications').set(auth(otherToken))
    .send({ ...input, academicYear: fixtureYear('2092/2093') });
  expect(response.status).toBe(201);
  const id = response.body.data.application.id;
  applicationIds.push(id);
  const results = await Promise.all([1, 2].map(() =>
    request(app).patch('/api/v1/applications/' + id + '/verify').set(auth(operatorToken))));
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
});
