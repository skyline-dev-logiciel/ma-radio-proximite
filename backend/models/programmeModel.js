const pool = require('../config/db');

async function getAllProgrammes() {
  const result = await pool.query('SELECT * FROM programmes ORDER BY id ASC');
  return result.rows;
}

async function createProgramme(jour, heure, nom, animateur, couleur) {
  const result = await pool.query(
    'INSERT INTO programmes (jour, heure, nom, animateur, couleur) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [jour, heure, nom, animateur, couleur]
  );
  return result.rows[0];
}

async function updateProgramme(id, jour, heure, nom, animateur, couleur) {
  const result = await pool.query(
    'UPDATE programmes SET jour = $1, heure = $2, nom = $3, animateur = $4, couleur = $5 WHERE id = $6 RETURNING *',
    [jour, heure, nom, animateur, couleur, id]
  );
  return result.rows[0];
}

async function deleteProgramme(id) {
  const result = await pool.query('DELETE FROM programmes WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}

module.exports = {
  getAllProgrammes,
  createProgramme,
  updateProgramme,
  deleteProgramme,
};
