const express = require('express');
const router = express.Router();
const { exportCosts } = require('../controllers/reports.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/export', exportCosts);

module.exports = router;
