const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

// On rend le dossier uploads accessible
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use('/uploads', express.static(uploadsDir));

// Initialisation de la base de données au démarrage
pool.query(`ALTER TABLE podcasts ADD COLUMN IF NOT EXISTS fichier_url TEXT`).then(() => {
  pool.query('SELECT COUNT(*) as count FROM podcasts', (err, res) => {
    if (parseInt(res.rows[0].count) === 0) {
      pool.query("INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4)", ["Le Hit Local - Émission 1", "DJ Abou", "1h45", null]);
      pool.query("INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4)", ["Culture & Société - Débat", "Sarah", "2h00", null]);
    }
  });
});
// Initialisation de la table programmes
pool.query(`
  CREATE TABLE IF NOT EXISTS programmes (
    id SERIAL PRIMARY KEY,
    jour VARCHAR(50),
    heure VARCHAR(50),
    nom VARCHAR(255),
    animateur VARCHAR(255),
    couleur VARCHAR(50)
  )
`).then(() => {
  pool.query('SELECT COUNT(*) as count FROM programmes', (err, res) => {
    if (parseInt(res.rows[0].count) === 0) {
      const insertProg = "INSERT INTO programmes (jour, heure, nom, animateur, couleur) VALUES ($1, $2, $3, $4, $5)";
      pool.query(insertProg, ["Lundi", "18h00 - 20h00", "Le Hit Local", "DJ Abou", "bg-blue-500"]);
      pool.query(insertProg, ["Mardi", "18h00 - 20h00", "Culture & Société", "Sarah", "bg-purple-500"]);
      pool.query(insertProg, ["Mercredi", "18h00 - 20h00", "Spécial Rapports", "Karim", "bg-orange-500"]);
    }
  });
});

// On branche les routes
app.use('/api', require('./routes/authRoutes'));
app.use('/api/podcasts', require('./routes/podcastRoutes'));
app.use('/api/programmes', require('./routes/programmeRoutes')); // <-- Ajoutez ça

// Lancement du serveur
app.listen(5000, () => {
  console.log('✅ Backend démarré sur http://localhost:5000 (Architecture modulaire)');
});