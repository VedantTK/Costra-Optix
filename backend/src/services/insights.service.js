const db = require('../config/db');
const awsAdapter = require('../adapters/aws.adapter');
const azureAdapter = require('../adapters/azure.adapter');
const gcpAdapter = require('../adapters/gcp.adapter');
const { decrypt } = require('../utils/crypto.util');
const { AppError } = require('../middleware/error.middleware');
const logger = require('../utils/logger');

const adapters = { aws: awsAdapter, azure: azureAdapter, gcp: gcpAdapter };

const getInsights = async (userId, filters = {}) => {
  let sql = 'SELECT * FROM cost_insights WHERE user_id = $1';
  const values = [userId];
  let idx = 2;
  if (filters.status) { sql += ` AND status = $${idx++}`; values.push(filters.status); }
  if (filters.cloud_provider) { sql += ` AND cloud_provider = $${idx++}`; values.push(filters.cloud_provider); }
  sql += ' ORDER BY estimated_savings DESC';
  const res = await db.query(sql, values);
  return res.rows;
};

const runDetection = async (userId) => {
  const accountsRes = await db.query(
    'SELECT * FROM cloud_accounts WHERE user_id = $1 AND is_active = TRUE',
    [userId]
  );

  let totalInsights = 0;
  for (const account of accountsRes.rows) {
    try {
      const credentials = JSON.parse(decrypt(account.credentials_encrypted));
      const adapter = adapters[account.cloud_provider];
      if (!adapter) continue;

      const insights = await adapter.detectHiddenCosts(credentials);
      for (const insight of insights) {
        await db.query(
          `INSERT INTO cost_insights
           (user_id, cloud_account_id, cloud_provider, account_id, resource_id, insight_type, description, estimated_savings)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT DO NOTHING`,
          [
            userId,
            account.id,
            account.cloud_provider,
            account.id,
            insight.resource_id,
            insight.insight_type,
            insight.description,
            insight.estimated_savings,
          ]
        );
        totalInsights++;
      }
    } catch (err) {
      logger.error(`Insight detection failed for account ${account.id}`, { error: err.message });
    }
  }
  return { detected: totalInsights };
};

const updateInsightStatus = async (userId, insightId, status) => {
  const validStatuses = ['open', 'dismissed', 'resolved'];
  if (!validStatuses.includes(status)) throw new AppError('Invalid status', 400);
  const res = await db.query(
    'UPDATE cost_insights SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
    [status, insightId, userId]
  );
  if (res.rows.length === 0) throw new AppError('Insight not found', 404);
  return res.rows[0];
};

module.exports = { getInsights, runDetection, updateInsightStatus };
