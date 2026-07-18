const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

router.get('/verified', (req, res) => {
  const filePath = path.join(__dirname, '../data/verified.json');
  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) return res.status(500).json({ error: 'Unable to read verified.json' });
    res.json(JSON.parse(data));
  });
});

module.exports = router;
