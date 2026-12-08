const service = require('../services/assessmentService');
const { parse } = require('../validators/applicationValidator');
const { recommendationSchema, rankingsSchema } = require('../validators/assessmentValidator');

class AssessmentController {
  static async rankings(req, res) {
    return res.json({ success: true, data: await service.rankings(parse(rankingsSchema, req.query)) });
  }
  static async detail(req, res) {
    return res.json({ success: true, data: { assessment: await service.detail(req.params.id, req.user) } });
  }
  static async recommend(req, res) {
    return res.json({ success: true, data: await service.recommend(req.params.id, req.user, parse(recommendationSchema, req.body)) });
  }
}
module.exports = AssessmentController;
