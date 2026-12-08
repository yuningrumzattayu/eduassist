class HealthController {
  static async check(_request, response) {
    return response.status(200).json({
      success: true,
      message: 'EduAssist API is running',
    });
  }
}

module.exports = HealthController;
