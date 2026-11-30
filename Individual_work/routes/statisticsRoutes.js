const express = require('express');

const statisticsController = require(
    '../controllers/statisticsController'
);

const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get(
    '/',
    isAuthenticated,
    statisticsController.getStatistics
);

module.exports = router;