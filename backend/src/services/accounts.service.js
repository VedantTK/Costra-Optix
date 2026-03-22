const db = require('../config/db');
const { encrypt, decrypt } = require('../utils/crypto.util');
const { AppError } = require('../middleware/error.middleware');
const awsAdapter = require('../adapters/aws.adapter');
const azureAdapter = require('../adapters/azure.adapter');
const gcpAdapter = require('../adapters/gcp.adapter');
const { categorizeService } = require('../utils/categories');

const adapters = { aws: awsAdapter, azure: azureAdapter, gcp: gcpAdapter };

const listAccounts = async (userId) => {
  const result = await db.query(
    'SELECT id, cloud_provider, account_alias, is_active, last_synced_at, created_at FROM cloud_accounts WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
};

const addAccount = async (userId, { cloud_provider, account_alias, credentials }) => {
  // Validate credentials with provider
  const adapter = adapters[cloud_provider];
  if (!adapter) throw new AppError(`Unknown provider: ${cloud_provider}`, 400);

  const isValid = await adapter.validateCredentials(credentials);
  if (!isValid) throw new AppError('Invalid cloud credentials', 400);

  const encrypted = encrypt(JSON.stringify(credentials));
  const result = await db.query(
    'INSERT INTO cloud_accounts (user_id, cloud_provider, account_alias, credentials_encrypted) VALUES ($1, $2, $3, $4) RETURNING id, cloud_provider, account_alias, is_active, created_at',
    [userId, cloud_provider, account_alias || null, encrypted]
  );
  return result.rows[0];
};

const deleteAccount = async (userId, accountId) => {
  const result = await db.query(
    'DELETE FROM cloud_accounts WHERE id = $1 AND user_id = $2 RETURNING id',
    [accountId, userId]
  );
  if (result.rows.length === 0) throw new AppError('Account not found', 404);
  return result.rows[0];
};

const getDecryptedCredentials = async (accountId, userId) => {
  const result = await db.query(
    'SELECT * FROM cloud_accounts WHERE id = $1 AND user_id = $2 AND is_active = TRUE',
    [accountId, userId]
  );
  if (result.rows.length === 0) throw new AppError('Account not found', 404);
  const account = result.rows[0];
  account.credentials = JSON.parse(decrypt(account.credentials_encrypted));
  return account;
};

const syncAccount = async (userId, accountId) => {
  const account = await getDecryptedCredentials(accountId, userId);
  const adapter = adapters[account.cloud_provider];
  const costs = await adapter.fetchCosts(account.credentials);
  
  // Upsert cost records
  for (const record of costs) {
    const category = categorizeService(record.service_name);
    await db.query(
      `INSERT INTO cost_records (user_id, cloud_provider, account_id, service_name, region, cost, currency, usage_date, service_category)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT DO NOTHING`,
      [userId, account.cloud_provider, record.account_id, record.service_name, record.region, record.cost, record.currency, record.usage_date, category]
    );
  }

  await db.query('UPDATE cloud_accounts SET last_synced_at = NOW() WHERE id = $1', [accountId]);
  return { synced: costs.length };
};

module.exports = { listAccounts, addAccount, deleteAccount, getDecryptedCredentials, syncAccount };
