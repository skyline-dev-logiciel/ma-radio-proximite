const { Pool } = require('pg');

const pool = new Pool({
  user: 'radio_user',
  host: 'localhost',
  database: 'radio_db',
  password: 'radio_password',
  port: 5432,
});

module.exports = pool;