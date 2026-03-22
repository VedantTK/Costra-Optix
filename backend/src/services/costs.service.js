const db = require('../config/db');
const { setCache, getCache } = require('../config/redis');

const EXCH_RATES = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.15,
  JPY: 150.2,
};

const convertCost = (amount, from, to) => {
  if (!from || !to || from === to) return amount;
  const inUsd = amount / (EXCH_RATES[from] || 1);
  return inUsd * (EXCH_RATES[to] || 1);
};

const buildFilters = (params) => {
  const conditions = ['cr.user_id = $1'];
  const values = [];
  let idx = 2;

  // Handle 'days' parameter by converting to start_date if not already provided
  let startDate = params.start_date;
  if (!startDate && params.days) {
    const days = parseInt(params.days);
    if (!isNaN(days)) {
      const d = new Date();
      d.setDate(d.getDate() - days);
      startDate = d.toISOString().slice(0, 10);
    }
  }

  if (startDate) { conditions.push(`cr.usage_date >= $${idx++}`); values.push(startDate); }
  if (params.end_date) { conditions.push(`cr.usage_date <= $${idx++}`); values.push(params.end_date); }
  if (params.cloud_provider) { conditions.push(`cr.cloud_provider = $${idx++}`); values.push(params.cloud_provider); }
  if (params.account_id) { conditions.push(`cr.account_id = $${idx++}`); values.push(params.account_id); }
  if (params.service_name) { conditions.push(`cr.service_name ILIKE $${idx++}`); values.push(`%${params.service_name}%`); }
  if (params.service_category) { conditions.push(`cr.service_category = $${idx++}`); values.push(params.service_category); }
  return { conditions, values };
};

const getSummary = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const cacheKey = `summary:${userId}:${JSON.stringify(filters)}`;
  const cached = await getCache(cacheKey).catch(() => null);
  if (cached) return cached;

  const { conditions, values } = buildFilters(filters);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);

  // Note: For conversion accuracy, real apps should JOIN with a currency rates table or convert in DB.
  // Here we convert programmatically for the demonstration.
  const fetchAndConvert = async (sql, vals) => {
    const res = await db.query(sql, vals);
    return res.rows.reduce((acc, row) => {
      return acc + convertCost(parseFloat(row.cost || 0), row.currency || 'USD', targetCurrency);
    }, 0);
  };

  const baseSql = `SELECT cost, currency FROM cost_records cr WHERE ${conditions.join(' AND ')}`;
  const total = await fetchAndConvert(baseSql, [userId, ...values]);
  
  const mtdConditions = [...conditions, `cr.usage_date >= $${values.length + 2}`];
  const mtd = await fetchAndConvert(`SELECT cost, currency FROM cost_records cr WHERE ${mtdConditions.join(' AND ')}`, [userId, ...values, monthStart]);
  
  const prevConditions = [...conditions, `cr.usage_date BETWEEN $${values.length + 2} AND $${values.length + 3}`];
  const prev = await fetchAndConvert(`SELECT cost, currency FROM cost_records cr WHERE ${prevConditions.join(' AND ')}`, [userId, ...values, prevMonthStart, prevMonthEnd]);

  const trend = prev === 0 ? 0 : ((mtd - prev) / prev) * 100;

  const result = {
    total: Math.round(total * 100) / 100,
    mtd: Math.round(mtd * 100) / 100,
    prev_month: Math.round(prev * 100) / 100,
    trend_pct: Math.round(trend * 100) / 100,
    currency: targetCurrency
  };
  await setCache(cacheKey, result, 300).catch(() => {});
  return result;
};

const getByService = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.service_name, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.service_name, cr.currency ORDER BY raw_cost DESC`;
  const res = await db.query(sql, [userId, ...values]);
  
  // Group by service and convert
  const grouped = {};
  res.rows.forEach(row => {
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    grouped[row.service_name] = (grouped[row.service_name] || 0) + converted;
  });

  return Object.entries(grouped)
    .map(([name, cost]) => ({ service_name: name, total_cost: Math.round(cost * 100) / 100 }))
    .sort((a, b) => b.total_cost - a.total_cost)
    .slice(0, 15);
};

const getByCategory = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.service_category, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.service_category, cr.currency`;
  const res = await db.query(sql, [userId, ...values]);
  
  const grouped = {};
  res.rows.forEach(row => {
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    grouped[row.service_category] = (grouped[row.service_category] || 0) + converted;
  });

  return Object.entries(grouped)
    .map(([category, cost]) => ({ category, total_cost: Math.round(cost * 100) / 100 }))
    .sort((a, b) => b.total_cost - a.total_cost);
};

const getByRegion = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.region, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.region, cr.currency`;
  const res = await db.query(sql, [userId, ...values]);
  
  const grouped = {};
  res.rows.forEach(row => {
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    grouped[row.region] = (grouped[row.region] || 0) + converted;
  });

  return Object.entries(grouped)
    .map(([region, cost]) => ({ region, total_cost: Math.round(cost * 100) / 100 }))
    .sort((a, b) => b.total_cost - a.total_cost);
};

const getDaily = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.usage_date, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.usage_date, cr.currency ORDER BY cr.usage_date ASC`;
  const res = await db.query(sql, [userId, ...values]);
  
  const grouped = {};
  res.rows.forEach(row => {
    const date = typeof row.usage_date === 'string' ? row.usage_date : row.usage_date.toISOString().slice(0, 10);
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    grouped[date] = (grouped[date] || 0) + converted;
  });

  return Object.entries(grouped)
    .map(([date, cost]) => ({ usage_date: date, total_cost: Math.round(cost * 100) / 100 }));
};

const getByProvider = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.cloud_provider, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.cloud_provider, cr.currency`;
  const res = await db.query(sql, [userId, ...values]);
  
  const grouped = {};
  res.rows.forEach(row => {
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    grouped[row.cloud_provider] = (grouped[row.cloud_provider] || 0) + converted;
  });

  return Object.entries(grouped)
    .map(([provider, cost]) => ({ cloud_provider: provider, total_cost: Math.round(cost * 100) / 100 }))
    .sort((a, b) => b.total_cost - a.total_cost);
};

const getForecast = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = now.getDate();

  const { mtd } = await getSummary(userId, { ...filters, currency: targetCurrency });
  const avgDaily = dayOfMonth === 0 ? 0 : mtd / dayOfMonth;
  const projectEom = avgDaily * daysInMonth;

  return {
    projected_eom: Math.round(projectEom * 100) / 100,
    daily_avg: Math.round(avgDaily * 100) / 100,
    days_left: daysInMonth - dayOfMonth,
    currency: targetCurrency
  };
};

const getUtilization = async (userId, filters = {}) => {
  // Simulate utilization based on common patterns
  // In production, this would fetch from CloudWatch/Azure Monitor
  return {
    compute_efficiency: 72, // %
    storage_efficiency: 85, // %
    overall_score: 78,
    idle_resources_count: 14,
    potential_rightsizing_savings: 450.00
  };
};

const getByRegionService = async (userId, filters = {}) => {
  const targetCurrency = filters.currency || 'USD';
  const { conditions, values } = buildFilters(filters);
  const sql = `SELECT cr.region, cr.service_name, cr.currency, SUM(cr.cost) as raw_cost
               FROM cost_records cr
               WHERE ${conditions.join(' AND ')}
               GROUP BY cr.region, cr.service_name, cr.currency
               ORDER BY cr.region, raw_cost DESC`;
  const res = await db.query(sql, [userId, ...values]);
  
  const regionMap = {};
  res.rows.forEach(row => {
    const converted = convertCost(parseFloat(row.raw_cost), row.currency, targetCurrency);
    if (!regionMap[row.region]) {
      regionMap[row.region] = { region: row.region, total: 0, services: [] };
    }
    regionMap[row.region].total += converted;
    regionMap[row.region].services.push({ 
      service_name: row.service_name, 
      cost: Math.round(converted * 100) / 100 
    });
  });

  return Object.values(regionMap)
    .map(r => ({ ...r, total: Math.round(r.total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
};

module.exports = { getSummary, getByService, getByRegion, getDaily, getByProvider, getByCategory, getForecast, getUtilization, getByRegionService };
