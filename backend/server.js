const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

const app = express();
const PORT = 3000;

// Session middleware
app.use(session({
  secret: 'your_secret_key',
  resave: false,
  saveUninitialized: false
}));

// JSON/body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// path.join(__dirname, '../frontend')
// app.use(express.static(path.join(__dirname, '../frontend/login')));
// app.use(express.static(path.join(__dirname, '../frontend')));


// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Auth routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Engineer routes
const engineerRoutes = require('./routes/engineers');
app.use('/api/engineers', engineerRoutes);

// Review routes
const reviewRoutes = require('./routes/reviews');
app.use('/api/reviews', reviewRoutes);





// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads');
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// JSON file paths
const engineersFile = path.join(__dirname, 'data', 'engineers.json');
const verifiedFile = path.join(__dirname, 'data', 'verified.json');

// Ensure data files exist
if (!fs.existsSync(engineersFile)) fs.writeFileSync(engineersFile, '[]');
if (!fs.existsSync(verifiedFile)) fs.writeFileSync(verifiedFile, '[]');

// Utility: read JSON safely
function readJSON(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error(`❗ Error reading ${filePath}:`, err.message);
    return [];
  }
}

// Upload new engineer
app.post('/upload', upload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'documents', maxCount: 5 }
]), (req, res) => {
  const { name, role, email, phone, charges } = req.body;
  const profilePhoto = req.files['profilePhoto']?.[0];
  const documents = req.files['documents'] || [];

  if (!name || !role || !profilePhoto || !charges || documents.length === 0) {
    return res.status(400).send('Missing required fields.');
  }

  const engineers = readJSON(engineersFile);
  const newEngineer = {
    id: Date.now(),
    name,
    role,
    email: email || '',
    phone: phone || '',
    charges,
    photo: `/uploads/${profilePhoto.filename}`,
    documents: documents.map(file => `/uploads/${file.filename}`),
    verified: false
  };

  engineers.push(newEngineer);
  fs.writeFileSync(engineersFile, JSON.stringify(engineers, null, 2));

  console.log('✅ New Engineer Uploaded:', name);
  res.send('Engineer uploaded successfully!');
});

// Get unverified engineers
app.get('/api/admin/pending', (req, res) => {
  const engineers = readJSON(engineersFile);
  const pending = engineers.filter(e => !e.verified);
  res.json(pending);
});

// Verify engineer
app.post('/api/admin/verify/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  console.log(`→ [VERIFY] Received request for id=${id}`);

  try {
    const engineers = readJSON(engineersFile);
    const verified = readJSON(verifiedFile);

    const idx = engineers.findIndex(e => e.id === id);
    if (idx === -1) {
      console.error(`  [VERIFY] No engineer with id ${id}`);
      return res.status(404).send(`No engineer with id ${id}`);
    }

    const [engineer] = engineers.splice(idx, 1);
    engineer.verified = true;
    verified.push(engineer);

    fs.writeFileSync(engineersFile, JSON.stringify(engineers, null, 2));
    fs.writeFileSync(verifiedFile, JSON.stringify(verified, null, 2));

    console.log(`  [VERIFY] Success: ${engineer.name}`);
    res.send('Engineer verified successfully!');
  } catch (err) {
    console.error('  [VERIFY] ERROR:', err);
    res.status(500).send(`Server error: ${err.message}`);
  }
});

// Reject engineer
app.post('/api/admin/reject/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const engineers = readJSON(engineersFile);
  const updatedEngineers = engineers.filter(e => e.id !== id);

  if (updatedEngineers.length === engineers.length) {
    console.log('Engineer not found for rejection');
    return res.status(404).send('Engineer not found.');
  }

  fs.writeFileSync(engineersFile, JSON.stringify(updatedEngineers, null, 2));
  console.log('❌ Engineer Rejected (ID):', id);
  res.send('Engineer rejected successfully!');
});

// Get verified engineers
app.get('/api/verified', (req, res) => {
  const verified = readJSON(verifiedFile);
  res.json(verified);
});

// Serve homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});