const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const router = express.Router();

const engineersPath = path.join(__dirname, '../data/engineers.json');

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Handle upload
router.post('/upload', upload.single('photo'), (req, res) => {
  const { name, role } = req.body;
  const photo = req.file;

  if (!name || !role || !photo) {
    return res.status(400).send('Missing fields or file.');
  }

  const newEngineer = {
    id: Date.now(),
    name,
    role,
    photo: `/uploads/${photo.filename}`,
    status: 'pending'
  };

  let engineers = [];
  if (fs.existsSync(engineersPath)) {
    engineers = JSON.parse(fs.readFileSync(engineersPath));
  }

  engineers.push(newEngineer);
  fs.writeFileSync(engineersPath, JSON.stringify(engineers, null, 2));

  res.send('✔️ Profile submitted for verification!');
});

module.exports = router;
