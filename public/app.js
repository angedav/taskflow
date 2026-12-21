const taskDueDateInput = document.getElementById('task-due-date');
const taskPriorityInput = document.getElementById('task-priority');
const PRIORITY_LABELS = {
  high: 'Haute',
  medium: 'Moyenne',
  low: 'Basse'
};
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskList = document.getElementById('task-list');
const countTotal = document.getElementById('count-total');
const countTodo = document.getElementById('count-todo');
const countDone = document.getElementById('count-done');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('search-input');

let searchQuery = '';
let allTasks = [];
let currentFilter = 'all';

// Mettre à jour les 3 compteurs
function updateStats() {
  const total = allTasks.length;
  const done = allTasks.filter((t) => t.status === 'done').length;
  const todo = total - done;

  countTotal.textContent = total;
  countTodo.textContent = todo;
  countDone.textContent = done;
}

// Afficher les tâches selon le filtre actif
function renderTasks() {
  updateStats();

  const filtered = allTasks.filter((task) => {
  const matchesFilter =
    currentFilter === 'todo'
      ? task.status !== 'done'
      : currentFilter === 'done'
      ? task.status === 'done'
      : true;
  const matchesSearch = task.title.toLowerCase().includes(searchQuery);
  return matchesFilter && matchesSearch;
});

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-message';
    empty.textContent = 'Aucune tâche dans cette catégorie.';
    taskList.appendChild(empty);
    return;
  }

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.status === 'done' ? 'done' : ''}`;

    const info = document.createElement('div');
info.className = 'task-info';

const span = document.createElement('span');
span.className = 'title';
span.textContent = task.title;

const priority = task.priority || 'medium';
const badge = document.createElement('span');
badge.className = `badge badge-${priority}`;
badge.textContent = PRIORITY_LABELS[priority] || 'Moyenne';

info.append(span, badge);
if (task.dueDate) {
      const dateSpan = document.createElement('span');
      const today = new Date().toISOString().split('T')[0];
      const isOverdue = task.status !== 'done' && task.dueDate < today;

      dateSpan.className = `due-date ${isOverdue ? 'overdue' : ''}`;
      const [year, month, day] = task.dueDate.split('-');
      dateSpan.textContent = isOverdue
        ? `Échéance dépassée : ${day}/${month}/${year}`
        : `Échéance : ${day}/${month}/${year}`;
      info.appendChild(dateSpan);
    }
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
    // Bouton Modifier
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-small btn-edit';
    editBtn.textContent = 'Modifier';
    editBtn.onclick = async () => {
      const newTitle = prompt('Nouveau titre de la tâche :', task.title);
      if (newTitle === null) return; // L'utilisateur a cliqué sur Annuler
      const trimmed = newTitle.trim();
      if (!trimmed) return;

      await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed })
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

    actions.append(toggleBtn, editBtn, deleteBtn);
    li.append(info, actions);
    taskList.appendChild(li);
  });
}

// Charger les tâches depuis l'API
async function loadTasks() {
  const res = await fetch('/api/tasks');
  allTasks = await res.json();
  renderTasks();
}

// Gestion du clic sur les boutons de filtre
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});
// Recherche en temps réel
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderTasks();
});
// Ajouter une nouvelle tâche
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  const priority = taskPriorityInput.value;
  const dueDate = taskDueDateInput.value || null;
  if (!title) return;

  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, priority, dueDate })
  });

  taskTitleInput.value = '';
  taskPriorityInput.value = 'medium';
  taskDueDateInput.value = '';
  loadTasks();
});

// Chargement initial
loadTasks();