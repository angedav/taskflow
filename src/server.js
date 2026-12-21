require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// 1. Connexion à la base de données SQLite (data/taskflow.db)
const DB_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}
const DB_PATH = path.join(DB_DIR, 'taskflow.db');
const db = new Database(DB_PATH);

// 2. Exécuter le schéma SQL pour créer la table si elle n'existe pas
const schemaPath = path.join(__dirname, '..', 'docs', 'schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schemaSql);

// 3. Importer automatiquement les anciennes tâches de tasks.json si la table est vide
const countRow = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();
const jsonFile = path.join(DB_DIR, 'tasks.json');
if (countRow.count === 0 && fs.existsSync(jsonFile)) {
  const oldTasks = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
  const insertOld = db.prepare(
    'INSERT INTO tasks (title, status, priority, due_date) VALUES (?, ?, ?, ?)'
  );
  for (const t of oldTasks) {
    insertOld.run(t.title, t.status || 'todo', t.priority || 'medium', t.dueDate || null);
  }
  console.log(`${oldTasks.length} tâche(s) importée(s) depuis tasks.json vers SQLite.`);
}

// Petit utilitaire : convertir le nom SQL (due_date) en nom JS (dueDate)
function formatTask(row) {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date
  };
}

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'sqlite', message: 'Bienvenue sur TaskFlow API !' });
});

// 1. LIRE (SELECT) : récupérer toutes les tâches
app.get('/api/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY id ASC').all();
  res.json(rows.map(formatTask));
});

// 2. CRÉER (INSERT) : ajouter une nouvelle tâche
app.post('/api/tasks', (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
  }

  const info = db
    .prepare('INSERT INTO tasks (title, status, priority, due_date) VALUES (?, ?, ?, ?)')
    .run(title.trim(), 'todo', priority || 'medium', dueDate || null);

  const newRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(formatTask(newRow));
});

// 3. MODIFIER (UPDATE) : mettre à jour une tâche
app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }

  const newTitle = req.body.title !== undefined ? req.body.title.trim() : existing.title;
  const newStatus = req.body.status !== undefined ? req.body.status : existing.status;
  const newPriority = req.body.priority !== undefined ? req.body.priority : existing.priority;
  const newDueDate = req.body.dueDate !== undefined ? (req.body.dueDate || null) : existing.due_date;

  db.prepare(
    'UPDATE tasks SET title = ?, status = ?, priority = ?, due_date = ? WHERE id = ?'
  ).run(newTitle, newStatus, newPriority, newDueDate, id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json(formatTask(updated));
});

// 4. SUPPRIMER (DELETE) : effacer une tâche
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Serveur TaskFlow (SQLite) démarré sur http://localhost:${PORT}`);
});