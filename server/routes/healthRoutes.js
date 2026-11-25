const express = require('express');
const { sendSuccess } = require('../utils/responseHandler');

const router = express.Router();

router.get('/', (req, res) => {
  return sendSuccess(res, 200, 'Service is healthy.', {
    status: 'healthy',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
