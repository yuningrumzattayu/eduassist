const { Student } = require('../models');
const { studentFor } = require('../services/applicationService');

class StudentController {
  static async me(req, res) {
    const student = await studentFor(req.user.id);
    return res.json({ success: true, data: { student } });
  }
  static async list(_req, res) {
    const students = await Student.findAll({
      include: [{ association: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['id', 'ASC']],
    });
    return res.json({ success: true, data: { students } });
  }
}
module.exports = StudentController;
