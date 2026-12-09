const request = require("supertest");
const app = require("../app");
const {
  sequelize,
  User,
  Student,
  Application,
  Assessment,
  Survey,
} = require("../models");
const config = require("../config/config");
const { signToken } = require("../helpers/jwt");
const { randomUUID, randomInt } = require("node:crypto");
const fixtureId = randomUUID();
const fixtureYear = (year) => `${year}-${fixtureId}`;
const nisn = String(randomInt(1000000000, 2147483647));

const users = [];
let student;
const ids = [];
let tokens;
const auth = (token) => ({ Authorization: "Bearer " + token });
const surveyInput = {
  surveyDate: "2026-12-08",
  findings: "Kondisi sesuai data",
  recommendation: "NOT_RECOMMENDED",
};
const economics = {
  monthlyIncome: 1500000,
  familyMembers: 5,
  dependents: 3,
  employmentStatus: "INFORMAL",
  housingStatus: "RENT",
};

beforeAll(async () => {
  process.env.JWT_SECRET = "phase-six-test-secret";
  const [[{ database }]] = await sequelize.query(
    "SELECT current_database() AS database",
  );
  expect(database).toBe(config.test.database);
  expect(database).not.toBe(config.development.database);
  for (const [i, role] of [
    "STUDENT",
    "OPERATOR",
    "ASSESSOR",
    "ADMIN",
  ].entries()) {
    const user = await User.create({
      name: "Phase Six " + i,
      email: "phase6-" + fixtureId + "-" + i + "@integration.test",
      password: "TestPassword123!",
      role,
    });
    users.push(user);
    if (role === "STUDENT")
      student = await Student.create({
        userId: user.id,
        nisn,
        className: "X A",
        address: "Alamat uji",
      });
  }
  tokens = Object.fromEntries(
    users.map((user) => [user.role, signToken(user.id)]),
  );
});
afterAll(async () => {
  await Survey.destroy({ where: { applicationId: ids } });
  await Assessment.destroy({ where: { applicationId: ids } });
  await Application.destroy({ where: { id: ids } });
  if (student) await student.destroy();
  for (const user of users) await user.destroy();
  await sequelize.close();
});
async function makeApplication(year, status) {
  const application = await Application.create({
    ...economics,
    academicYear: fixtureYear(year),
    studentId: student.id,
    status,
  });
  ids.push(application.id);
  return application;
}
const surveyUrl = (id) => "/api/v1/applications/" + id + "/survey";
const decisionUrl = (id) => "/api/v1/applications/" + id + "/decision";

test("survei tersimpan dan terbaca oleh assessor dan admin", async () => {
  const application = await makeApplication("2070/2071", "RECOMMENDED");
  const created = await request(app)
    .post(surveyUrl(application.id))
    .set(auth(tokens.ASSESSOR))
    .send(surveyInput);
  expect(created.status).toBe(201);
  expect(created.body.data.survey).toMatchObject({
    ...surveyInput,
    applicationId: application.id,
    surveyedBy: users[2].id,
  });
  expect((await application.reload()).status).toBe("SURVEY_COMPLETED");
  for (const role of ["ASSESSOR", "ADMIN"]) {
    const response = await request(app)
      .get(surveyUrl(application.id))
      .set(auth(tokens[role]));
    expect(response.status).toBe(200);
    expect(response.body.data.survey.id).toBe(created.body.data.survey.id);
    expect(JSON.stringify(response.body)).not.toContain("password");
  }
  expect(
    (
      await request(app)
        .post(surveyUrl(application.id))
        .set(auth(tokens.ASSESSOR))
        .send(surveyInput)
    ).status,
  ).toBe(409);
});

test("validasi survei dan pembatasan akses", async () => {
  const application = await makeApplication("2071/2072", "RECOMMENDED");
  for (const input of [
    { ...surveyInput, surveyDate: "2026-02-30" },
    { ...surveyInput, findings: "  " },
    { ...surveyInput, recommendation: "APPROVED" },
    { ...surveyInput, surveyedBy: users[3].id },
    {},
  ])
    expect(
      (
        await request(app)
          .post(surveyUrl(application.id))
          .set(auth(tokens.ASSESSOR))
          .send(input)
      ).status,
    ).toBe(400);
  for (const role of ["STUDENT", "OPERATOR", "ADMIN"]) {
    expect(
      (
        await request(app)
          .post(surveyUrl(application.id))
          .set(auth(tokens[role]))
          .send(surveyInput)
      ).status,
    ).toBe(403);
  }
  for (const role of ["STUDENT", "OPERATOR"]) {
    expect(
      (
        await request(app)
          .get(surveyUrl(application.id))
          .set(auth(tokens[role]))
      ).status,
    ).toBe(403);
  }
  expect(
    (await request(app).get(surveyUrl(application.id)).set(auth(tokens.ADMIN)))
      .status,
  ).toBe(404);
  expect((await application.reload()).status).toBe("RECOMMENDED");
  expect(await Survey.count({ where: { applicationId: application.id } })).toBe(
    0,
  );
});

test("status yang salah dan survei ganda ditolak", async () => {
  const wrongStatus = await makeApplication("2072/2073", "ASSESSED");
  expect(
    (
      await request(app)
        .post(surveyUrl(wrongStatus.id))
        .set(auth(tokens.ASSESSOR))
        .send(surveyInput)
    ).status,
  ).toBe(409);
  const existing = await makeApplication("2073/2074", "RECOMMENDED");
  await Survey.create({
    ...surveyInput,
    applicationId: existing.id,
    surveyedBy: users[2].id,
  });
  expect(
    (
      await request(app)
        .post(surveyUrl(existing.id))
        .set(auth(tokens.ASSESSOR))
        .send(surveyInput)
    ).status,
  ).toBe(409);
  expect((await existing.reload()).status).toBe("RECOMMENDED");
});

test("dua survei bersamaan hanya menghasilkan satu data", async () => {
  const application = await makeApplication("2074/2075", "RECOMMENDED");
  const responses = await Promise.all(
    [1, 2].map(() =>
      request(app)
        .post(surveyUrl(application.id))
        .set(auth(tokens.ASSESSOR))
        .send(surveyInput),
    ),
  );
  expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(await Survey.count({ where: { applicationId: application.id } })).toBe(
    1,
  );
  expect((await application.reload()).status).toBe("SURVEY_COMPLETED");
});

test("kegagalan update status membatalkan penyimpanan survei", async () => {
  const application = await makeApplication("2075/2076", "RECOMMENDED");
  const failure = jest
    .spyOn(Application.prototype, "update")
    .mockRejectedValueOnce(new Error("update gagal"));
  try {
    expect(
      (
        await request(app)
          .post(surveyUrl(application.id))
          .set(auth(tokens.ASSESSOR))
          .send(surveyInput)
      ).status,
    ).toBe(500);
  } finally {
    failure.mockRestore();
  }
  expect((await application.reload()).status).toBe("RECOMMENDED");
  expect(await Survey.count({ where: { applicationId: application.id } })).toBe(
    0,
  );
});

test.each(["APPROVED", "REJECTED"])(
  "admin mencatat keputusan %s dengan survei valid",
  async (decision) => {
    const application = await makeApplication(
      decision === "APPROVED" ? "2076/2077" : "2077/2078",
      "RECOMMENDED",
    );
    expect(
      (
        await request(app)
          .post(surveyUrl(application.id))
          .set(auth(tokens.ASSESSOR))
          .send(surveyInput)
      ).status,
    ).toBe(201);
    for (const role of ["STUDENT", "OPERATOR", "ASSESSOR"]) {
      expect(
        (
          await request(app)
            .patch(decisionUrl(application.id))
            .set(auth(tokens[role]))
            .send({ decision, decisionNotes: "Hasil rapat" })
        ).status,
      ).toBe(403);
    }
    expect(
      (
        await request(app)
          .patch(decisionUrl(application.id))
          .set(auth(tokens.ADMIN))
          .send({ decision, decisionNotes: " " })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .patch(decisionUrl(application.id))
          .set(auth(tokens.ADMIN))
          .send({ decision: "PENDING", decisionNotes: "Catatan" })
      ).status,
    ).toBe(400);
    const response = await request(app)
      .patch(decisionUrl(application.id))
      .set(auth(tokens.ADMIN))
      .send({ decision, decisionNotes: "Hasil rapat" });
    expect(response.status).toBe(200);
    expect(response.body.data.application).toMatchObject({
      status: decision,
      decidedBy: users[3].id,
      decisionNotes: "Hasil rapat",
    });
    expect(response.body.data.application.decidedAt).toBeTruthy();
    const summary = await request(app)
      .get("/api/v1/dashboard/summary")
      .query({ academicYear: application.academicYear })
      .set(auth(tokens.ADMIN));
    expect(summary.body.data.summary.statusCounts[decision]).toBe(1);
    expect(
      summary.body.data.summary[
        decision === "APPROVED" ? "totalApproved" : "totalRejected"
      ],
    ).toBe(1);
    expect(summary.body.data.summary.totalSurveys).toBe(1);
    expect(
      (
        await request(app)
          .patch(decisionUrl(application.id))
          .set(auth(tokens.ADMIN))
          .send({ decision, decisionNotes: "Lagi" })
      ).status,
    ).toBe(409);
  },
);

test("keputusan memerlukan status dan hasil survei valid", async () => {
  const missing = await makeApplication("2078/2079", "SURVEY_COMPLETED");
  const decision = { decision: "APPROVED", decisionNotes: "Catatan" };
  expect(
    (
      await request(app)
        .patch(decisionUrl(missing.id))
        .set(auth(tokens.ADMIN))
        .send(decision)
    ).status,
  ).toBe(409);
  await Survey.create({
    ...surveyInput,
    findings: " ",
    applicationId: missing.id,
    surveyedBy: users[2].id,
  });
  expect(
    (
      await request(app)
        .patch(decisionUrl(missing.id))
        .set(auth(tokens.ADMIN))
        .send(decision)
    ).status,
  ).toBe(409);
  const incorrect = await makeApplication("2079/2080", "RECOMMENDED");
  expect(
    (
      await request(app)
        .patch(decisionUrl(incorrect.id))
        .set(auth(tokens.ADMIN))
        .send(decision)
    ).status,
  ).toBe(409);
  expect((await missing.reload()).decidedBy).toBeNull();
});

test("dua keputusan bersamaan hanya satu yang berhasil", async () => {
  const application = await makeApplication("2095/2096", "RECOMMENDED");
  await request(app)
    .post(surveyUrl(application.id))
    .set(auth(tokens.ASSESSOR))
    .send(surveyInput);
  const results = await Promise.all(
    ["APPROVED", "REJECTED"].map((decision) =>
      request(app)
        .patch(decisionUrl(application.id))
        .set(auth(tokens.ADMIN))
        .send({ decision, decisionNotes: "Catatan" }),
    ),
  );
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
});

test("dashboard agregat dan filter tahun ajaran", async () => {
  const application = await makeApplication("2096/2097", "RECOMMENDED");
  await Assessment.create({
    applicationId: application.id,
    incomeScore: 40,
    dependentScore: 20,
    employmentScore: 15,
    housingScore: 10,
    totalScore: 85,
  });
  await request(app)
    .post(surveyUrl(application.id))
    .set(auth(tokens.ASSESSOR))
    .send(surveyInput);
  await request(app)
    .patch(decisionUrl(application.id))
    .set(auth(tokens.ADMIN))
    .send({ decision: "APPROVED", decisionNotes: "Catatan" });
  const path = "/api/v1/dashboard/summary";
  for (const role of ["OPERATOR", "ASSESSOR", "ADMIN"]) {
    const response = await request(app)
      .get(path)
      .query({ academicYear: application.academicYear })
      .set(auth(tokens[role]));
    expect(response.status).toBe(200);
    expect(response.body.data.summary).toMatchObject({
      totalApplications: 1,
      totalAssessed: 1,
      totalSurveys: 1,
      totalApproved: 1,
      totalRejected: 0,
      statusCounts: {
        SUBMITTED: 0,
        APPROVED: 1,
        REJECTED: 0,
        SURVEY_COMPLETED: 0,
      },
    });
    expect(response.body.data.summary.totalStudents).toBeGreaterThanOrEqual(1);
    expect(Object.keys(response.body.data.summary.statusCounts)).toHaveLength(
      9,
    );
  }
  const all = await request(app).get(path).set(auth(tokens.ADMIN));
  const empty = await request(app)
    .get(path)
    .query({ academicYear: fixtureYear("tahun-kosong") })
    .set(auth(tokens.ADMIN));
  expect(empty.body.data.summary.totalStudents).toBe(
    all.body.data.summary.totalStudents,
  );
  expect(empty.body.data.summary.totalApplications).toBe(0);
  expect((await request(app).get(path).set(auth(tokens.STUDENT))).status).toBe(
    403,
  );
  expect(
    (
      await request(app)
        .get(path)
        .query({ academicYear: "" })
        .set(auth(tokens.ADMIN))
    ).status,
  ).toBe(400);
});
