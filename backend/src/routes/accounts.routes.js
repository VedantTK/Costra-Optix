const express = require('express');
const router = express.Router();
const { list, add, remove, sync } = require('../controllers/accounts.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

router.use(authenticate);
router.get('/', list);
router.post('/', validate(schemas.addAccount), add);
router.delete('/:id', remove);
router.post('/:id/sync', sync);

module.exports = router;
