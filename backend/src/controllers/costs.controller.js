const costsService = require('../services/costs.service');

const summary = async (req, res, next) => {
  try {
    const data = await costsService.getSummary(req.user.id, req.query);
    res.json(data);
  } catch (err) { next(err); }
};

const byService = async (req, res, next) => {
  try {
    const data = await costsService.getByService(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const byRegion = async (req, res, next) => {
  try {
    const data = await costsService.getByRegion(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const daily = async (req, res, next) => {
  try {
    const data = await costsService.getDaily(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const byProvider = async (req, res, next) => {
  try {
    const data = await costsService.getByProvider(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const byCategory = async (req, res, next) => {
  try {
    const data = await costsService.getByCategory(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const byRegionService = async (req, res, next) => {
  try {
    const data = await costsService.getByRegionService(req.user.id, req.query);
    res.json({ data });
  } catch (err) { next(err); }
};

const forecast = async (req, res, next) => {
  try {
    const data = await costsService.getForecast(req.user.id, req.query);
    res.json(data);
  } catch (err) { next(err); }
};

const utilization = async (req, res, next) => {
  try {
    const data = await costsService.getUtilization(req.user.id, req.query);
    res.json(data);
  } catch (err) { next(err); }
};

module.exports = { summary, byService, byRegion, daily, byProvider, byCategory, forecast, utilization, byRegionService };
