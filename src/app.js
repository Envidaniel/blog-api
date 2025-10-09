require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { verifyToken } = require('../middleware/auth');
const authController = require('../controllers/authController');
const blogRoutes = require('../routes/blog');
const app = express();
const port = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: '*' }));  // Restreins en prod
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(express.json());

// Auth routes
app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);

// Blog routes
app.use('/api/blog', blogRoutes);

// Test route protégée
app.get('/api/protected', verifyToken, (req, res) => {
  res.json({ message: 'Accès autorisé', user: req.user });
});

app.listen(port, () => console.log(`Blog API live sur http://localhost:${port}`));


module.exports = {app};