const fs = require('fs');
const path = require('path');
const podcastModel = require('../models/podcastModel');

const uploadsDir = path.join(__dirname, '..', 'uploads');

async function getPodcasts(req, res) {
  try {
    const podcasts = await podcastModel.getAllPodcasts();
    res.json(podcasts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createPodcasts(req, res) {
  try {
    const { titre, animateur, duree } = req.body;
    const fichiers = req.files;
    const podcastsCrees = [];

    if (fichiers && fichiers.length > 0) {
      for (let i = 0; i < fichiers.length; i++) {
        const fichierUrl = `/uploads/${fichiers[i].filename}`;
        const titreFinal = fichiers.length > 1 ? `${titre} - Partie ${i + 1}` : titre;
        const podcast = await podcastModel.createPodcast(titreFinal, animateur, duree, fichierUrl);
        podcastsCrees.push(podcast);
      }
    } else {
      const podcast = await podcastModel.createPodcast(titre, animateur, duree, null);
      podcastsCrees.push(podcast);
    }

    res.status(201).json(podcastsCrees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updatePodcast(req, res) {
  try {
    const { id } = req.params;
    const { titre, animateur, duree } = req.body;
    const podcast = await podcastModel.updatePodcast(id, titre, animateur, duree);
    if (!podcast) {
      return res.status(404).json({ error: 'Podcast non trouvé' });
    }
    res.json(podcast);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deletePodcast(req, res) {
  try {
    const { id } = req.params;
    const podcast = await podcastModel.findPodcastById(id);
    if (!podcast) {
      return res.status(404).json({ error: 'Podcast non trouvé' });
    }

    if (podcast.fichier_url) {
      const filePath = path.join(uploadsDir, path.basename(podcast.fichier_url));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await podcastModel.deletePodcast(id);
    res.json({ message: 'Podcast supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getPodcasts,
  createPodcasts,
  updatePodcast,
  deletePodcast,
};
