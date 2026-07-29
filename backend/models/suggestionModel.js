const pool = require('../config/db');

async function getAllSuggestions() {
  const result = await pool.query('SELECT * FROM suggestions ORDER BY created_at DESC');
  return result.rows;
}

async function createSuggestion(nom, email, message) {
  const result = await pool.query(
    'INSERT INTO suggestions (nom, email, message) VALUES ($1, $2, $3) RETURNING *',
    [nom || null, email || null, message]
  );
  return result.rows[0];
}

async function deleteSuggestion(id) {
  const result = await pool.query('DELETE FROM suggestions WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}

module.exports = {
  getAllSuggestions,
  createSuggestion,
  deleteSuggestion,
};
