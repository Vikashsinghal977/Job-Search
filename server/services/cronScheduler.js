const cron = require('node-cron');
const { importJobs } = require('./jobImporter');

/**
 * Initialize cron job scheduler
 * Runs job import every 1 hour
 */
const initializeCronJobs = () => {
  // Run every hour at minute 0
  // Cron pattern: "0 * * * *" means at 00:00 of every hour
  const cronJob = cron.schedule('0 * * * *', async () => {
    console.log('\n⏰ Cron job triggered - Starting scheduled import');
    try {
      await importJobs();
    } catch (error) {
      console.error('✗ Cron job error:', error.message);
    }
  });

  console.log('✓ Cron scheduler initialized - Job import scheduled every 1 hour');

  return cronJob;
};

module.exports = {
  initializeCronJobs,
};
