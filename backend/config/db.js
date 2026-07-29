const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'radio_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'radio_db',
  password: process.env.DB_PASSWORD || 'radio_password',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
});

module.exports = pool;