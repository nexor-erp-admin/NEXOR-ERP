const express = require('express');
const router = express.Router();
const controller = require('./controller');

router.get('/', controller.renderMovil);
router.get('/api/menu', controller.getMenuData);
router.get('/api/access/:codigo', controller.checkAccess);

module.exports = router;
