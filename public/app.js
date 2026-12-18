const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskList = document.getElementById('task-list');

// Charger et afficher toutes les tâches depuis l'API
async function loadTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();

  taskList.innerHTML = '';
  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.status === 'done' ? 'done' : ''}`;

    const span = document.createElement('span');
    span.className = 'title';
    span.textContent = task.title;

    const actions = document.createElement('div');
    actions.className = 'actions';

    // Bouton Terminer / Réouvrir
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn-small btn-toggle';
    toggleBtn.textContent = task.status === 'done' ? 'Réouvrir' : 'Terminer';
    toggleBtn.onclick = async () => {
      const newStatus = task.status === 'done' ? 'todo' : 'done';
      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      loadTasks();
    };

    // Bouton Supprimer
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-small btn-delete';
    deleteBtn.textContent = 'Supprimer';
    deleteBtn.onclick = async () => {
      await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      loadTasks();
    };

    actions.append(toggleBtn, deleteBtn);
    li.append(span, actions);
    taskList.appendChild(li);
  });
}

// Ajouter une nouvelle tâche via le formulaire
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });

  taskTitleInput.value = '';
  loadTasks();
});

// Chargement initial à l'ouverture de la page
loadTasks();