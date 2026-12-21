require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

app.use(express.json());
app.use(express.static('public'));

// 1. Connexion SQLite
const DB_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}
const db = new Database(path.join(DB_DIR, 'taskflow.db'));

// 2. Exécuter le schéma SQL
const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'docs', 'schema.sql'), 'utf-8');
db.exec(schemaSql);

// Migration douce : ajouter la colonne user_id si la table tasks existait déjà sans elle
const columns = db.prepare('PRAGMA table_info(tasks)').all();
if (!columns.some((col) => col.name === 'user_id')) {
  db.exec('ALTER TABLE tasks ADD COLUMN user_id INTEGER');
}

function formatTask(row) {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date
  };
}

// Middleware de protection : vérifie le token JWT dans l'en-tête Authorization
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Connexion requise.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // Contient { userId, email }
    next();
  } catch {
    return res.status(401).json({ error: 'Session invalide ou expirée.' });
  }
}

// --- ROUTES D'AUTHENTIFICATION ---

// Inscription
app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password || password.length < 4) {
    return res.status(400).json({ error: 'Email et mot de passe (4 caractères min.) obligatoires.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(normalizedEmail, passwordHash);

  const userId = info.lastInsertRowid;
  const token = jwt.sign({ userId, email: normalizedEmail }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: userId, email: normalizedEmail } });
});

// Connexion
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe obligatoires.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email } });
});

// Route de santé (publique)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'sqlite', auth: 'jwt' });
});

// --- ROUTES TÂCHES (PROTÉGÉES PAR requireAuth) ---

app.get('/api/tasks', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.userId);
  res.json(rows.map(formatTask));
});

app.post('/api/tasks', requireAuth, (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
  }
  const info = db
    .prepare('INSERT INTO tasks (user_id, title, status, priority, due_date) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.userId, title.trim(), 'todo', priority || 'medium', dueDate || null);

  const newRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(formatTask(newRow));
});

app.patch('/api/tasks/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db
    .prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(id, req.user.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }

  const newTitle = req.body.title !== undefined ? req.body.title.trim() : existing.title;
  const newStatus = req.body.status !== undefined ? req.body.status : existing.status;
  const newPriority = req.body.priority !== undefined ? req.body.priority : existing.priority;
  const newDueDate = req.body.dueDate !== undefined ? (req.body.dueDate || null) : existing.due_date;

  db.prepare(
    'UPDATE tasks SET title = ?, status = ?, priority = ?, due_date = ? WHERE id = ? AND user_id = ?'
  ).run(newTitle, newStatus, newPriority, newDueDate, id, req.user.userId);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json(formatTask(updated));
});

app.delete('/api/tasks/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const info = db
    .prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .run(id, req.user.userId);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Serveur TaskFlow (SQLite + Auth) démarré sur http://localhost:${PORT}`);
});