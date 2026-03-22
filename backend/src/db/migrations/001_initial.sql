-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Refresh tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cloud accounts
CREATE TABLE IF NOT EXISTS cloud_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  cloud_provider VARCHAR(10) NOT NULL CHECK (cloud_provider IN ('aws','azure','gcp')),
  account_alias VARCHAR(100),
  credentials_encrypted TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Normalized cost records
CREATE TABLE IF NOT EXISTS cost_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  cloud_provider VARCHAR(10) NOT NULL,
  account_id VARCHAR(255) NOT NULL,
  service_name VARCHAR(255),
  region VARCHAR(100),
  cost NUMERIC(14,6) NOT NULL DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'USD',
  usage_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hidden cost / optimization insights
CREATE TABLE IF NOT EXISTS cost_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  cloud_account_id UUID REFERENCES cloud_accounts(id) ON DELETE CASCADE,
  cloud_provider VARCHAR(10) NOT NULL,
  account_id VARCHAR(255),
  resource_id VARCHAR(255),
  insight_type VARCHAR(100),
  description TEXT,
  estimated_savings NUMERIC(14,6) DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'USD',
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open','dismissed','resolved')),
  detected_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cost_records_user_date ON cost_records(user_id, usage_date);
CREATE INDEX IF NOT EXISTS idx_cost_records_provider ON cost_records(cloud_provider);
CREATE INDEX IF NOT EXISTS idx_cost_records_account ON cost_records(account_id);
CREATE INDEX IF NOT EXISTS idx_insights_user ON cost_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_insights_status ON cost_insights(status);
CREATE INDEX IF NOT EXISTS idx_cloud_accounts_user ON cloud_accounts(user_id);
