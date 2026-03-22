const cron = require('node-cron');
const db = require('../config/db');
const insightsService = require('../services/insights.service');
const logger = require('../utils/logger');

// Run every Sunday at 03:00 AM server time
cron.schedule('0 3 * * 0', async () => {
  logger.info('Running weekly optimization analysis job...');
  try {
    const users = await db.query('SELECT id FROM users');
    
    for (const user of users.rows) {
      try {
        const result = await insightsService.runDetection(user.id);
        logger.info(`Detected ${result.detected} new insights for user ${user.id}`);
      } catch (err) {
        logger.error(`Optimization analysis failed for user ${user.id}`, { error: err.message });
      }
    }
    logger.info('Weekly optimization analysis job completed');
  } catch (err) {
    logger.error('Weekly optimization analysis job failed', { error: err.message });
  }
});
