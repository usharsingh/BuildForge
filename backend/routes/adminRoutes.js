const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Path to engineers.json
const engineersFilePath = path.join(__dirname, '../data/engineers.json');

// Helper: Read engineers
function readEngineers() {
  const data = fs.readFileSync(engineersFilePath, 'utf-8');
  return JSON.parse(data);
}

// Helper: Write engineers
function writeEngineers(engineers) {
  fs.writeFileSync(engineersFilePath, JSON.stringify(engineers, null, 2), 'utf-8');
}

// GET all engineers who are not verified
router.get('/engineers', (req, res) => {
  const engineers = readEngineers();
  const pendingEngineers = engineers.filter(e => e.verified === false);
  res.json(pendingEngineers);
});

// POST approve engineer
router.post('/verify/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const engineers = readEngineers();
  
  const engineerIndex = engineers.findIndex(e => e.id === id);
  if (engineerIndex !== -1) {
    engineers[engineerIndex].verified = true;
    writeEngineers(engineers);
    res.sendStatus(200);
  } else {
    res.status(404).send('Engineer not found');
  }
});

// POST reject engineer
router.post('/reject/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let engineers = readEngineers();

  const engineerIndex = engineers.findIndex(e => e.id === id);
  if (engineerIndex !== -1) {
    engineers.splice(engineerIndex, 1); // Remove engineer from list
    writeEngineers(engineers);
    res.sendStatus(200);
  } else {
    res.status(404).send('Engineer not found');
  }
});

module.exports = router;
