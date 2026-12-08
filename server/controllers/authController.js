const { User } = require('../models');
const { verifyPassword } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');
const httpError = require('../helpers/httpError');
const loginSchema = require('../validators/authValidator');

class AuthController {
  static async login(request, response) {
    const result = loginSchema.safeParse(request.body);
    if (!result.success) throw httpError(400, 'Email atau password tidak valid');
    const user = await User.findOne({ where: { email: result.data.email } });
    if (!user || !(await verifyPassword(result.data.password, user.password))) {
      throw httpError(401, 'Email atau password salah');
    }
    return response.json({
      success: true,
      data: { token: signToken(user.id), user: { id: user.id, email: user.email, role: user.role } },
    });
  }

  static async me(request, response) {
    return response.json({ success: true, data: { user: request.user } });
  }
}

module.exports = AuthController;
