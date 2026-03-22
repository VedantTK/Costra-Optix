require('./config/env'); // validate env vars on startup
const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');
const { pool } = require('./config/db');
const { getRedis } = require('./config/redis');

// Import background jobs
require('./jobs/costSync.job');
require('./jobs/optimizationAnalysis.job');

const PORT = config.port;

async function startServer() {
  try {
    // Test DB connection
    await pool.query('SELECT 1');
    logger.info('PostgreSQL connected successfully');

    // Connect Redis
    await getRedis().connect().catch(() => logger.warn('Redis unavailable – caching disabled'));

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} in ${config.nodeEnv} mode`);
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
}

startServer();
