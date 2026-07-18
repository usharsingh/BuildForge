const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const router = express.Router();

const DATA_PATH = path.join(__dirname, '../data/engineers.json');
const UPLOADS_FOLDER = path.join(__dirname, '../public/uploads');

// Ensure folders exist
if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, '[]', 'utf-8');
}
if (!fs.existsSync(UPLOADS_FOLDER)) {
    fs.mkdirSync(UPLOADS_FOLDER, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_FOLDER);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});
const upload = multer({ storage });

// POST route to upload engineer
router.post('/upload', upload.single('photo'), (req, res) => {
    const { name, email, phone } = req.body;
    const photoPath = req.file ? '/uploads/' + req.file.filename : '';

    const newEngineer = {
        name,
        email,
        phone,
        photo: photoPath,
        status: 'pending'
    };

    const engineers = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
    engineers.push(newEngineer);
    fs.writeFileSync(DATA_PATH, JSON.stringify(engineers, null, 2));

    res.json({ message: "Profile submitted for verification." });
});

module.exports = router;
