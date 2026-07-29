const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const podcastController = require('../controllers/podcastController');
const verifyAdmin = require('../middlewares/auth');

// Configuration de l'upload
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.get('/', podcastController.getPodcasts);
  try {
    const result = await pool.query('SELECT * FROM podcasts ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', verifyAdmin, upload.array('fichiers_audio', 10), podcastController.createPodcasts);

router.put('/:id', verifyAdmin, podcastController.updatePodcast);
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

router.delete('/:id', verifyAdmin, podcastController.deletePodcast);

module.exports = router;