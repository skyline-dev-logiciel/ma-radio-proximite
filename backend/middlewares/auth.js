const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (authHeader !== 'Bearer fake-jwt-token-admin') {
    return res.status(403).json({ error: 'Accès refusé.' });
  }
  next();
};

module.exports = verifyAdmin;