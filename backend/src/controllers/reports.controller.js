const db = require('../config/db');
const { exportCsv } = require('../utils/csvExport.util');

const exportCosts = async (req, res, next) => {
  try {
    const { start_date, end_date, cloud_provider, format } = req.query;
    if (format !== 'csv') {
      return res.status(400).json({ error: 'Only CSV format is supported currently.' });
    }

    let sql = `SELECT usage_date, cloud_provider, service_name, region, cost, currency 
               FROM cost_records WHERE user_id = $1`;
    const values = [req.user.id];
    let idx = 2;

    if (start_date) { sql += ` AND usage_date >= $${idx++}`; values.push(start_date); }
    if (end_date) { sql += ` AND usage_date <= $${idx++}`; values.push(end_date); }
    if (cloud_provider) { sql += ` AND cloud_provider = $${idx++}`; values.push(cloud_provider); }

    sql += ` ORDER BY usage_date DESC, cost DESC`;

    const result = await db.query(sql, values);

    const columns = [
      { key: 'usage_date', header: 'Date' },
      { key: 'cloud_provider', header: 'Provider' },
      { key: 'service_name', header: 'Service' },
      { key: 'region', header: 'Region' },
      { key: 'cost', header: 'Cost' },
      { key: 'currency', header: 'Currency' },
    ];

    exportCsv(res, 'cloud_costs_export.csv', result.rows, columns);
  } catch (err) {
    next(err);
  }
};

module.exports = { exportCosts };
