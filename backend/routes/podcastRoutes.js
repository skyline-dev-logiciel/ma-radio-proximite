const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// On importe ce dont on a besoin
const pool = require('../config/db');
const verifyAdmin = require('../middlewares/auth');

// Configuration de l'upload
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// GET : Récupérer les podcasts
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM podcasts ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST : Ajouter un podcast (Protégé)
router.post('/', verifyAdmin, upload.array('fichiers_audio', 10), async (req, res) => {
  try {
    const { titre, animateur, duree } = req.body;
    const fichiers = req.files;
    const podcastsCrees = [];

    if (fichiers && fichiers.length > 0) {
      for (let i = 0; i < fichiers.length; i++) {
        const fichierUrl = `/uploads/${fichiers[i].filename}`;
        const titreFinal = fichiers.length > 1 ? `${titre} - Partie ${i + 1}` : titre;
        const result = await pool.query(
          'INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4) RETURNING *',
          [titreFinal, animateur, duree, fichierUrl]
        );
        podcastsCrees.push(result.rows[0]);
      }
    } else {
      const result = await pool.query(
        'INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4) RETURNING *',
        [titre, animateur, duree, null]
      );
      podcastsCrees.push(result.rows[0]);
    }
    res.status(201).json(podcastsCrees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT : Modifier un podcast (Protégé)
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { titre, animateur, duree } = req.body;
    const result = await pool.query(
      'UPDATE podcasts SET titre = $1, animateur = $2, duree = $3 WHERE id = $4 RETURNING *',
      [titre, animateur, duree, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Podcast non trouvé' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE : Supprimer un podcast (Protégé)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const podcast = await pool.query('SELECT fichier_url FROM podcasts WHERE id = $1', [id]);
    if (podcast.rows.length > 0 && podcast.rows[0].fichier_url) {
      const filePath = path.join(uploadsDir, path.basename(podcast.rows[0].fichier_url));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await pool.query('DELETE FROM podcasts WHERE id = $1', [id]);
    res.json({ message: 'Podcast supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;