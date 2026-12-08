const service = require('../services/surveyService');
const { parse } = require('../validators/applicationValidator');
const { surveySchema, decisionSchema } = require('../validators/surveyValidator');

class SurveyController {
  static async create(req, res) {
    const survey = await service.create(req.params.id, req.user, parse(surveySchema, req.body));
    return res.status(201).json({ success: true, data: { survey } });
  }
  static async detail(req, res) {
    const survey = await service.detail(req.params.id, req.user);
    return res.json({ success: true, data: { survey } });
  }
  static async decide(req, res) {
    const application = await service.decide(req.params.id, req.user, parse(decisionSchema, req.body));
    return res.json({ success: true, data: { application } });
  }
}
module.exports = SurveyController;
