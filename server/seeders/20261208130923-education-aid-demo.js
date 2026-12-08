const { QueryTypes } = require('sequelize');
const { hashPassword } = require('../helpers/bcrypt');
const students = require('../data/demo-students.json');

const academicYear = '2026/2027';
const demoDomain = 'demo.eduassist.test';
const demoPassword = 'KelasDemo2026!';
const staff = [
  { name: 'Ratna Wardani', email: 'admin@' + demoDomain, role: 'ADMIN' },
  { name: 'Dedi Kusuma', email: 'operator@' + demoDomain, role: 'OPERATOR' },
  { name: 'Nita Anggraini', email: 'assessor@' + demoDomain, role: 'ASSESSOR' },
];

function studentEmail(nisn) {
  return nisn + '@' + demoDomain;
}

const accounts = [...staff, ...students.map(({ name, nisn }) => ({
  name, email: studentEmail(nisn), role: 'STUDENT',
}))];
const applicants = students.filter(student => student.application);

module.exports = {
  async up(queryInterface) {
    const timestamps = { created_at: new Date(), updated_at: new Date() };
    const users = [];
    for (const account of accounts) {
      users.push({ ...account, password: await hashPassword(demoPassword), ...timestamps });
    }
    await queryInterface.sequelize.transaction(async transaction => {
      const options = { transaction, returning: true };
      const insertedUsers = await queryInterface.bulkInsert('users', users, options);
      const userIds = new Map(insertedUsers.map(user => [user.email, user.id]));
      const profiles = students.map(student => ({
        user_id: userIds.get(studentEmail(student.nisn)), nisn: student.nisn,
        class_name: student.className, address: student.address, ...timestamps,
      }));
      const insertedStudents = await queryInterface.bulkInsert('students', profiles, options);
      const studentIds = new Map(insertedStudents.map(student => [student.nisn, student.id]));
      const applications = applicants.map(({ nisn, application }) => ({
        student_id: studentIds.get(nisn), academic_year: academicYear,
        monthly_income: application.monthlyIncome, family_members: application.familyMembers,
        dependents: application.dependents, employment_status: application.employmentStatus,
        housing_status: application.housingStatus, status: 'SUBMITTED', ...timestamps,
      }));
      const insertedApplications = await queryInterface.bulkInsert('applications', applications, options);
      const applicationIds = new Map(insertedApplications.map(row => [row.student_id, row.id]));
      const documents = applicants.map(({ nisn }) => ({
        application_id: applicationIds.get(studentIds.get(nisn)), document_type: 'SKTM',
        file_name: 'demo-sktm-' + nisn + '.pdf', file_path: null, ...timestamps,
      }));
      await queryInterface.bulkInsert('documents', documents, { transaction });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async transaction => {
      for (const student of students) {
        const email = studentEmail(student.nisn);
        const [profiles] = await queryInterface.sequelize.query(
          `SELECT s.id FROM students s JOIN users u ON u.id = s.user_id
           WHERE s.nisn = :nisn AND u.email = :email AND u.role = 'STUDENT' FOR UPDATE`,
          { replacements: { nisn: student.nisn, email }, transaction },
        );
        if (profiles.length !== 1) throw new Error('Profil demo berubah. Undo dibatalkan.');
        const studentId = profiles[0].id;
        if (student.application) {
          const [applications] = await queryInterface.sequelize.query(
            `SELECT id FROM applications WHERE student_id = :studentId
             AND academic_year = :academicYear AND status = 'SUBMITTED' FOR UPDATE`,
            { replacements: { studentId, academicYear }, transaction },
          );
          if (applications.length !== 1) throw new Error('Pengajuan demo berubah. Undo dibatalkan.');
          const applicationId = applications[0].id;
          const deleted = await queryInterface.bulkDelete('documents', {
            application_id: applicationId, document_type: 'SKTM',
            file_name: 'demo-sktm-' + student.nisn + '.pdf', file_path: null,
          }, { transaction, type: QueryTypes.BULKDELETE });
          if (deleted !== 1) throw new Error('Dokumen demo berubah. Undo dibatalkan.');
          await queryInterface.bulkDelete('applications', { id: applicationId }, { transaction });
        }
        await queryInterface.bulkDelete('students', { id: studentId }, { transaction });
      }
      for (const { email, role } of accounts) {
        await queryInterface.bulkDelete('users', { email, role }, { transaction });
      }
    });
  },
};
