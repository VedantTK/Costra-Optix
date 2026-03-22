const express = require('express');
const router = express.Router();
const { get, detect, dismiss } = require('../controllers/insights.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', get);
router.post('/detect', detect);
router.patch('/:id/dismiss', dismiss);

module.exports = router;
