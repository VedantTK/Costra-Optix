const insightsService = require('../services/insights.service');

const get = async (req, res, next) => {
  try {
    const insights = await insightsService.getInsights(req.user.id, req.query);
    res.json({ insights });
  } catch (err) { next(err); }
};

const detect = async (req, res, next) => {
  try {
    const result = await insightsService.runDetection(req.user.id);
    res.json({ message: 'Detection completed', ...result });
  } catch (err) { next(err); }
};

const dismiss = async (req, res, next) => {
  try {
    const insight = await insightsService.updateInsightStatus(req.user.id, req.params.id, 'dismissed');
    res.json({ message: 'Insight dismissed', insight });
  } catch (err) { next(err); }
};

module.exports = { get, detect, dismiss };
