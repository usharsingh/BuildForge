const express = require('express');
const router = express.Router();
const db = require('../db');

// GET engineer profile with reviews
router.get('/:id', (req, res) => {
  const engineerId = req.params.id;

  const engineerQuery = 'SELECT * FROM verified_engineers WHERE id = ?';
  const reviewQuery = `
    SELECT r.rating, r.comment, r.created_at, u.name as user_name
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.engineer_id = ?
    ORDER BY r.created_at DESC
  `;
  const avgRatingQuery = 'SELECT AVG(rating) as average_rating FROM reviews WHERE engineer_id = ?';

  db.query(engineerQuery, [engineerId], (err, engineerResult) => {
    if (err) return res.status(500).json({ error: 'DB error: ' + err });
    if (engineerResult.length === 0) return res.status(404).json({ message: 'Engineer not found' });

    db.query(reviewQuery, [engineerId], (err, reviews) => {
      if (err) return res.status(500).json({ error: 'DB error: ' + err });

      db.query(avgRatingQuery, [engineerId], (err, avgResult) => {
        if (err) return res.status(500).json({ error: 'DB error: ' + err });

        res.json({
          engineer: engineerResult[0],
          reviews,
          average_rating: parseFloat(avgResult[0].average_rating || 0).toFixed(2),
        });
      });
    });
  });
});

module.exports = router;
