require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Chemin vers notre fichier de stockage JSON
const DATA_FILE = path.join(__dirname, '..', 'data', 'tasks.json');

app.use(express.json());
app.use(express.static('public'));

// Lire les tâches depuis data/tasks.json (ou créer le fichier s'il n'existe pas)
function loadTasks() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialTasks = [
      { id: 1, title: 'Apprendre le Vibe Coding', status: 'done' },
      { id: 2, title: 'Rendre TaskFlow persistant', status: 'in_progress' }
    ];
    saveTasks(initialTasks);
    return initialTasks;
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Écrire la liste des tâches dans data/tasks.json
function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

// Chargement initial au démarrage du serveur
let tasks = loadTasks();
let nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bienvenue sur TaskFlow API !' });
});

// 1. LIRE : récupérer toutes les tâches
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// 2. CRÉER : ajouter une nouvelle tâche et sauvegarder
app.post('/api/tasks', (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
  }
  const newTask = {
    id: nextId++,
    title: title.trim(),
    status: 'todo',
    priority: priority || 'medium',
    dueDate: dueDate || null
  };
  tasks.push(newTask);
  saveTasks(tasks);
  res.status(201).json(newTask);
});

// 3. MODIFIER : changer le titre ou le statut et sauvegarder
app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, title, priority, dueDate } = req.body;
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  if (title !== undefined) task.title = title.trim();
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate || null;

  saveTasks(tasks);
  res.json(task);
});

// 4. SUPPRIMER : effacer une tâche et sauvegarder
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  tasks.splice(index, 1);
  saveTasks(tasks);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Serveur TaskFlow démarré sur http://localhost:${PORT}`);
});