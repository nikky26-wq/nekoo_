const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const defaultDb = {
  users: {},
  messages: {
    arijit: [
      { id: 1, user: 'Ananya', tag: 'Girl • Street Jacket', text: 'Late night Arijit + rain = pure comfort.', likes: 14 }
    ],
    shreya: [
      { id: 1, user: 'Meera', tag: 'Girl • Traditional', text: 'Shreya Ghoshal’s classical runs give me chills every time.', likes: 19 }
    ],
    rahman: [
      { id: 1, user: 'Kabir', tag: 'Artist • Cosmic', text: 'Kun Faya Kun in headphones feels like floating.', likes: 22 }
    ],
    dhvani: [
      { id: 1, user: 'Riya', tag: 'Girl • One-Piece', text: 'Vaaste and Leja Re are still on repeat!', likes: 11 }
    ],
    diljit: [
      { id: 1, user: 'Harpreet', tag: 'Boy • Western', text: 'Diljit energy always lifts the whole room.', likes: 16 }
    ],
    pritam: [
      { id: 1, user: 'Vikram', tag: 'Boy • Cozy', text: 'Ilahi + road trip = best combo ever.', likes: 13 }
    ],
    sunidhi: [
      { id: 1, user: 'Naina', tag: 'Girl • Make-up & Star', text: 'Sunidhi’s power vocals are unmatched.', likes: 15 }
    ],
    armaan: [
      { id: 1, user: 'Siddharth', tag: 'Boy • Cozy', text: 'Soft romantic vibes all evening.', likes: 9 }
    ]
  },
  leaderboard: [
    { name: 'Ananya', score: 160, tribe: 'Arijit Singh' },
    { name: 'Meera', score: 140, tribe: 'Shreya Ghoshal' },
    { name: 'Kabir', score: 120, tribe: 'A.R. Rahman' }
  ]
};

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.post('/api/auth', (req, res) => {
  const { name, email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const db = readDb();
  const cleanName = (name && name.trim()) || email.split('@')[0];

  if (!db.users[email]) {
    db.users[email] = {
      name: cleanName,
      email,
      avatar: {
        base: 'girl',
        outfit: 'boy-jacket',
        makeup: 'rosy-glow',
        sticker: 'star',
        singer: 'arijit',
        bg: '#FFD7E2'
      },
      score: 0
    };
  } else if (name && name.trim()) {
    db.users[email].name = cleanName;
  }
  writeDb(db);
  res.json({ user: db.users[email] });
});

app.put('/api/avatar', (req, res) => {
  const { email, avatar } = req.body;
  if (!email || !avatar) return res.status(400).json({ error: 'Missing data' });
  const db = readDb();
  if (!db.users[email]) return res.status(404).json({ error: 'User not found' });
  db.users[email].avatar = avatar;
  writeDb(db);
  res.json({ avatar: db.users[email].avatar });
});

app.get('/api/messages/:artistId', (req, res) => {
  const db = readDb();
  res.json({ messages: db.messages[req.params.artistId] || [] });
});

app.post('/api/messages/:artistId', (req, res) => {
  const { artistId } = req.params;
  const { user, text, tag } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Text required' });
  const db = readDb();
  if (!db.messages[artistId]) db.messages[artistId] = [];
  const msg = {
    id: Date.now(),
    user: user || 'Guest',
    tag: tag || 'Fan',
    text: text.trim(),
    likes: 0
  };
  db.messages[artistId].push(msg);
  writeDb(db);
  res.status(201).json({ message: msg });
});

app.post('/api/messages/:artistId/:id/like', (req, res) => {
  const { artistId, id } = req.params;
  const db = readDb();
  const list = db.messages[artistId] || [];
  const msg = list.find(m => String(m.id) === String(id));
  if (!msg) return res.status(404).json({ error: 'Not found' });
  msg.likes += 1;
  writeDb(db);
  res.json({ likes: msg.likes });
});

app.get('/api/game/leaderboard', (req, res) => {
  const db = readDb();
  res.json({ leaderboard: db.leaderboard });
});

app.post('/api/game/score', (req, res) => {
  const { name, email, points, tribe } = req.body;
  const db = readDb();
  const playerName = name || 'Guest';
  const pts = Number(points) || 0;

  if (email && db.users[email]) {
    db.users[email].score = (db.users[email].score || 0) + pts;
  }

  const found = db.leaderboard.find(x => x.name === playerName);
  if (found) {
    found.score += pts;
    if (tribe) found.tribe = tribe;
  } else {
    db.leaderboard.push({ name: playerName, score: pts, tribe: tribe || 'Arijit Singh' });
  }

  db.leaderboard.sort((a, b) => b.score - a.score);
  db.leaderboard = db.leaderboard.slice(0, 10);
  writeDb(db);
  res.json({ leaderboard: db.leaderboard });
});

app.listen(PORT, () => {
  console.log(`Muoo server running at http://localhost:${PORT}`);
});
