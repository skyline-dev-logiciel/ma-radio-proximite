const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// On rend le dossier uploads accessible
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

app.use('/api', require('./routes/authRoutes'));
app.use('/api/podcasts', require('./routes/podcastRoutes'));
app.use('/api/programmes', require('./routes/programmeRoutes'));
app.use('/api/suggestions', require('./routes/suggestionRoutes'));

app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS podcasts (
      id SERIAL PRIMARY KEY,
      titre VARCHAR(255) NOT NULL,
      animateur VARCHAR(255),
      duree VARCHAR(50),
      fichier_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS programmes (
      id SERIAL PRIMARY KEY,
      jour VARCHAR(50),
      heure VARCHAR(50),
      nom VARCHAR(255),
      animateur VARCHAR(255),
      couleur VARCHAR(50),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  const { rows: podcastCount } = await pool.query('SELECT COUNT(*) as count FROM podcasts');
  if (parseInt(podcastCount[0].count, 10) === 0) {
    const insertPodcast = 'INSERT INTO podcasts (titre, animateur, duree, fichier_url) VALUES ($1, $2, $3, $4)';
    await pool.query(insertPodcast, ['Le Hit Local - Émission 1', 'DJ Abou', '1h45', null]);
    await pool.query(insertPodcast, ['Culture & Société - Débat', 'Sarah', '2h00', null]);
  }

  const { rows: programmeCount } = await pool.query('SELECT COUNT(*) as count FROM programmes');
  if (parseInt(programmeCount[0].count, 10) === 0) {
    const insertProg = 'INSERT INTO programmes (jour, heure, nom, animateur, couleur) VALUES ($1, $2, $3, $4, $5)';
    await pool.query(insertProg, ['Lundi', '18h00 - 20h00', 'Le Hit Local', 'DJ Abou', 'bg-blue-500']);
    await pool.query(insertProg, ['Mardi', '18h00 - 20h00', 'Culture & Société', 'Sarah', 'bg-purple-500']);
    await pool.query(insertProg, ['Mercredi', '18h00 - 20h00', 'Spécial Rapports', 'Karim', 'bg-orange-500']);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS suggestions (
      id SERIAL PRIMARY KEY,
      nom VARCHAR(255),
      email VARCHAR(255),
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
}

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Backend démarré sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Impossible d'initialiser la base de données", err);
    process.exit(1);
  });