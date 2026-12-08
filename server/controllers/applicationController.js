const service = require('../services/applicationService');
const { createSchema, updateSchema, reviseSchema, listSchema, parse } = require('../validators/applicationValidator');

class ApplicationController {
  static async list(req, res) {
    return res.json({ success: true, data: await service.list(req.user, parse(listSchema, req.query)) });
  }
  static async detail(req, res) {
    return res.json({ success: true, data: { application: await service.get(req.params.id, req.user, { include: service.includes }) } });
  }
  static async create(req, res) {
    return res.status(201).json({ success: true, data: { application: await service.create(req.user, parse(createSchema, req.body)) } });
  }
  static async update(req, res) {
    return res.json({ success: true, data: { application: await service.change(req.params.id, req.user, 'update', parse(updateSchema, req.body)) } });
  }
  static async resubmit(req, res) {
    return res.json({ success: true, data: { application: await service.change(req.params.id, req.user, 'resubmit') } });
  }
  static async verify(req, res) {
    return res.json({ success: true, data: { application: await service.change(req.params.id, req.user, 'verify') } });
  }
  static async revise(req, res) {
    return res.json({ success: true, data: { application: await service.change(req.params.id, req.user, 'revise', parse(reviseSchema, req.body)) } });
  }
}
module.exports = ApplicationController;
