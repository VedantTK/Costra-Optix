const cron = require('node-cron');
const db = require('../config/db');
const accountsService = require('../services/accounts.service');
const logger = require('../utils/logger');

// Run every day at 02:00 AM server time
cron.schedule('0 2 * * *', async () => {
  logger.info('Running nightly cost sync job...');
  try {
    const activeAccounts = await db.query('SELECT id, user_id FROM cloud_accounts WHERE is_active = TRUE');
    
    for (const acc of activeAccounts.rows) {
      try {
        await accountsService.syncAccount(acc.user_id, acc.id);
        logger.info(`Synced account ${acc.id} for user ${acc.user_id}`);
      } catch (err) {
        logger.error(`Nightly sync failed for account ${acc.id}`, { error: err.message });
      }
    }
    logger.info('Nightly cost sync job completed');
  } catch (err) {
    logger.error('Nightly cost sync job failed', { error: err.message });
  }
});
