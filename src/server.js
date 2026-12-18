require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public')); // Sert les fichiers HTML, CSS et JS du dossier public/

// Notre fausse base de données en mémoire (un simple tableau pour commencer)
let tasks = [
  { id: 1, title: 'Apprendre le Vibe Coding', status: 'done' },
  { id: 2, title: 'Créer l’API de TaskFlow', status: 'in_progress' }
];
let nextId = 3;

// Route de test existante
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bienvenue sur TaskFlow API !' });
});

// 1. LIRE (READ) : récupérer toutes les tâches
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// 2. CRÉER (CREATE) : ajouter une nouvelle tâche
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
  }
  const newTask = {
    id: nextId++,
    title: title.trim(),
    status: 'todo'
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// 3. MODIFIER (UPDATE) : changer le statut d'une tâche
app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, title } = req.body;
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  if (title !== undefined) task.title = title.trim();
  if (status !== undefined) task.status = status;

  res.json(task);
});

// 4. SUPPRIMER (DELETE) : effacer une tâche
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tâche introuvable.' });
  }
  tasks.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Serveur TaskFlow démarré sur http://localhost:${PORT}`);
});