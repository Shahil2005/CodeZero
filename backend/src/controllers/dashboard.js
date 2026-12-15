const asyncHandler = require('../utils/asyncHandler');
const { getStats } = require('../services/dashboard');

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await getStats(req.user._id);
  res.json({ success: true, data: stats });
});

module.exports = { getDashboardStats };
