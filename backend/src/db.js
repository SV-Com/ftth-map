const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  database: process.env.POSTGRES_DB || 'ftthmap',
  user: process.env.POSTGRES_USER || 'ftth',
  password: process.env.POSTGRES_PASSWORD || 'ftthpass',
});

module.exports = pool;
