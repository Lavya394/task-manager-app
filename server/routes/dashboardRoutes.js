const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Dashboard routes require authentication
router.get('/', protect, dashboardController.getDashboardStats);

module.exports = router;
