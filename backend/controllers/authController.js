const login = (req, res) => {
  const password = req.body.password;
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const token = process.env.ADMIN_TOKEN || 'fake-jwt-token-admin';

  if (password === expectedPassword) {
    return res.json({ success: true, token });
  }

  return res.status(401).json({ success: false, message: 'Mot de passe incorrect' });
};

module.exports = {
  login,
};
