const express = require('express');
const router = express.Router();
const programmeController = require('../controllers/programmeController');
const verifyAdmin = require('../middlewares/auth');

// GET : Récupérer tous les programmes
router.get('/', programmeController.getProgrammes);
  try {
    const result = await pool.query('SELECT * FROM programmes ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', verifyAdmin, programmeController.createProgramme);

router.put('/:id', verifyAdmin, programmeController.updateProgramme);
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

router.delete('/:id', verifyAdmin, programmeController.deleteProgramme);

module.exports = router;