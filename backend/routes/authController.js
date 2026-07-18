const fs = require('fs');
const path = require('path');

const usersFile = path.join(__dirname, '../data/users.json');

function readUsers() {
  if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
  return JSON.parse(fs.readFileSync(usersFile));
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

exports.register = (req, res) => {
  const { username, password } = req.body;
  const users = readUsers();

  if (users.find(u => u.username === username)) {
    return res.status(400).send('User already exists');
  }

  users.push({ username, password }); // No hashing here for simplicity
  writeUsers(users);
  res.send('User registered');
};

exports.login = (req, res) => {
  const { username, password } = req.body;
  const users = readUsers();

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).send('Invalid credentials');
  }

  res.send({ message: 'Login successful', username });
};
