const programmeModel = require('../models/programmeModel');

async function getProgrammes(req, res) {
  try {
    const programmes = await programmeModel.getAllProgrammes();
    res.json(programmes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createProgramme(req, res) {
  try {
    const { jour, heure, nom, animateur, couleur } = req.body;
    const programme = await programmeModel.createProgramme(jour, heure, nom, animateur, couleur);
    res.status(201).json(programme);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateProgramme(req, res) {
  try {
    const { id } = req.params;
    const { jour, heure, nom, animateur, couleur } = req.body;
    const programme = await programmeModel.updateProgramme(id, jour, heure, nom, animateur, couleur);
    if (!programme) {
      return res.status(404).json({ error: 'Programme non trouvé' });
    }
    res.json(programme);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteProgramme(req, res) {
  try {
    const { id } = req.params;
    const programme = await programmeModel.deleteProgramme(id);
    if (!programme) {
      return res.status(404).json({ error: 'Programme non trouvé' });
    }
    res.json({ message: 'Programme supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getProgrammes,
  createProgramme,
  updateProgramme,
  deleteProgramme,
};
