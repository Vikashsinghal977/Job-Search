const express = require('express');
const { importJobs, getImportHistory } = require('../services/jobImporter');

const router = express.Router();

/**
 * POST /api/import/run
 * Manually trigger job import
 */
router.post('/run', async (req, res) => {
  try {
    console.log('📌 Manual import triggered via API');
    const result = await importJobs();
    
    res.json({
      success: true,
      message: 'Job import completed',
      data: result,
    });
  } catch (error) {
    console.error('Error during manual import:', error.message);
    res.status(500).json({
      success: false,
      message: 'Job import failed',
      error: error.message,
    });
  }
});

/**
 * GET /api/import/history
 * Get import history with pagination
 */
router.get('/history', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await getImportHistory(page, limit);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching import history:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch import history',
      error: error.message,
    });
  }
});

module.exports = router;
