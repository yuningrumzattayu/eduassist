const service = require('../services/dashboardService');
const { parse } = require('../validators/applicationValidator');
const { dashboardSchema } = require('../validators/surveyValidator');

class DashboardController {
  static async summary(req, res) {
    const summary = await service.summary(parse(dashboardSchema, req.query));
    return res.json({ success: true, data: { summary } });
  }
}
module.exports = DashboardController;
