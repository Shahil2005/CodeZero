const express = require('express');
const { getDashboardStats } = require('../controllers/dashboard');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);
router.get('/stats', getDashboardStats);

module.exports = router;
