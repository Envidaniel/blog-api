const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

module.exports = {
  verifyToken: (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Pas de token' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;  // Attache user (id, username, etc.)
      next();
    } catch (err) {
      res.status(401).json({ error: 'Token invalide/expiré' });
    }
  }
};