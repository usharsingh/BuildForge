const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware to ensure user is logged in
function requireLogin(req, res, next) {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(401).json({ message: 'Login required to post a review' });
  }
}

// POST: Submit a review
router.post('/:engineerId', requireLogin, (req, res) => {
  const { engineerId } = req.params;
  const { rating, comment } = req.body;
  const userName = req.session.user.name;

  const sql = 'INSERT INTO reviews (engineer_id, user_name, rating, comment) VALUES (?, ?, ?, ?)';
  db.query(sql, [engineerId, userName, rating, comment], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Review submitted successfully!' });
  });
});

// GET: Get reviews for an engineer
router.get('/:engineerId', (req, res) => {
  const { engineerId } = req.params;

  const sql = 'SELECT user_name, rating, comment, created_at FROM reviews WHERE engineer_id = ? ORDER BY created_at DESC';
  db.query(sql, [engineerId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;
