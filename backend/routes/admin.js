// routes/admin.js
const fs = require('fs');
const path = require('path');
const express = require('express');
const router = express.Router();

const dataPath = path.join(__dirname, '../data/engineers.json');
let engineers = require(dataPath);

router.post('/verify/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = engineers.findIndex(e => e.id === id);
  if (index !== -1) {
    engineers[index].verified = true;
    fs.writeFileSync(dataPath, JSON.stringify(engineers, null, 2));
    return res.sendStatus(200);
  }
  res.status(404).send('Engineer not found');
});
router.post('/reject/:id', (req, res) => {
  const id = parseInt(req.params.id);
  engineers = engineers.filter(e => e.id !== id);
  fs.writeFileSync(dataPath, JSON.stringify(engineers, null, 2));
  res.sendStatus(200);
});
