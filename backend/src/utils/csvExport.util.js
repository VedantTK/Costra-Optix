const { stringify } = require('csv-stringify');

const exportCsv = (res, filename, data, columns) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const stringifier = stringify({ header: true, columns });
  stringifier.on('error', (err) => {
    console.error('CSV export error', err);
    res.status(500).end();
  });

  stringifier.pipe(res);
  data.forEach((row) => stringifier.write(row));
  stringifier.end();
};

module.exports = { exportCsv };
