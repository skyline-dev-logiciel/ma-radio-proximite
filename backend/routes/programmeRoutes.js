const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const verifyAdmin = require('../middlewares/auth');

// GET : Récupérer tous les programmes
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM programmes ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST : Ajouter un programme (Protégé)
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { jour, heure, nom, animateur, couleur } = req.body;
    const result = await pool.query(
      'INSERT INTO programmes (jour, heure, nom, animateur, couleur) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [jour, heure, nom, animateur, couleur]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT : Modifier un programme (Protégé)
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { jour, heure, nom, animateur, couleur } = req.body;
    const result = await pool.query(
      'UPDATE programmes SET jour = $1, heure = $2, nom = $3, animateur = $4, couleur = $5 WHERE id = $6 RETURNING *',
      [jour, heure, nom, animateur, couleur, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Programme non trouvé' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE : Supprimer un programme (Protégé)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM programmes WHERE id = $1', [id]);
    res.json({ message: 'Programme supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;