const express = require('express');
const router = express.Router();

// POST : Connexion
router.post('/login', (req, res) => {
  if (req.body.password === 'admin123') {
    res.json({ success: true, token: 'fake-jwt-token-admin' });
  } else {
    res.status(401).json({ success: false, message: 'Mot de passe incorrect' });
  }
});

module.exports = router;