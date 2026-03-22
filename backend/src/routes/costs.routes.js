const express = require('express');
const router = express.Router();
const { summary, byService, byRegion, daily, byProvider, byCategory, forecast, utilization, byRegionService } = require('../controllers/costs.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/summary', summary);
router.get('/by-service', byService);
router.get('/by-region', byRegion);
router.get('/daily', daily);
router.get('/by-provider', byProvider);
router.get('/by-category', byCategory);
router.get('/forecast', forecast);
router.get('/utilization', utilization);
router.get('/by-region-service', byRegionService);

module.exports = router;
