const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const usersFile = path.join(__dirname, '../data/users.json');

// Make sure users.json exists
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, '[]');
}

// Utility: Read users
function readUsers() {
  const data = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(data);
}

// Utility: Write users
function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, username, password } = req.body;
  if (!name || !username || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  const users = readUsers();
  const existing = users.find(u => u.username === username);
  if (existing) {
    return res.status(409).json({ success: false, message: 'Username already taken' });
  }

  const newUser = {
    id: Date.now(),
    name,
    username,
    password
  };

  users.push(newUser);
  writeUsers(users);

  res.json({
    success: true,
    message: 'User registered successfully',
    user: {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username
    }
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const users = readUsers();

  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        username: user.username
      }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

module.exports = router;
