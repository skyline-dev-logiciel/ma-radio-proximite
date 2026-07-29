const pool = require('../config/db');

async function getAllPodcasts() {
  const result = await pool.query('SELECT * FROM podcasts ORDER BY id DESC');
  return result.rows;
}

async function createPodcast(titre, animateur, duree, fichierUrl) {
  const result = await pool.query(
    'INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4) RETURNING *',
    [titre, animateur, duree, fichierUrl]
  );
  return result.rows[0];
}

async function updatePodcast(id, titre, animateur, duree) {
  const result = await pool.query(
    'UPDATE podcasts SET titre = $1, animateur = $2, duree = $3 WHERE id = $4 RETURNING *',
    [titre, animateur, duree, id]
  );
  return result.rows[0];
}

async function deletePodcast(id) {
  const result = await pool.query('DELETE FROM podcasts WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}

async function findPodcastById(id) {
  const result = await pool.query('SELECT * FROM podcasts WHERE id = $1', [id]);
  return result.rows[0];
}

module.exports = {
  getAllPodcasts,
  createPodcast,
  updatePodcast,
  deletePodcast,
  findPodcastById,
};
