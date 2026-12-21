// Éléments d'authentification
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const authForm = document.getElementById('auth-form');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authSubmit = document.getElementById('auth-submit');
const authError = document.getElementById('auth-error');
const userEmailSpan = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');

// Éléments des tâches
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskPriorityInput = document.getElementById('task-priority');
const taskDueDateInput = document.getElementById('task-due-date');
const taskList = document.getElementById('task-list');
const countTotal = document.getElementById('count-total');
const countTodo = document.getElementById('count-todo');
const countDone = document.getElementById('count-done');
const filterButtons = document.querySelectorAll('.filters .filter-btn');
const searchInput = document.getElementById('search-input');
const filterPrioritySelect = document.getElementById('filter-priority');
const sortBySelect = document.getElementById('sort-by');
// Éléments de la modale d'édition
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editIdInput = document.getElementById('edit-id');
const editTitleInput = document.getElementById('edit-title');
const editPriorityInput = document.getElementById('edit-priority');
const editDueDateInput = document.getElementById('edit-due-date');
const editCancelBtn = document.getElementById('edit-cancel');
const PRIORITY_ORDER = {
  high: 1,
  medium: 2,
  low: 3
};

const PRIORITY_LABELS = {
  high: 'Haute',
  medium: 'Moyenne',
  low: 'Basse'
};

let authMode = 'login'; // 'login' ou 'register'
let allTasks = [];
let currentFilter = 'all';
let searchQuery = '';

// Helpers pour stocker / lire / effacer la session
function getToken() {
  return localStorage.getItem('taskflow_token');
}

function getUserEmail() {
  return localStorage.getItem('taskflow_email');
}

function saveSession(token, email) {
  localStorage.setItem('taskflow_token', token);
  localStorage.setItem('taskflow_email', email);
}

function clearSession() {
  localStorage.removeItem('taskflow_token');
  localStorage.removeItem('taskflow_email');
  allTasks = [];
  updateView();
}

// Basculer entre l'écran de connexion et l'application
function updateView() {
  const token = getToken();
  if (token) {
    authSection.hidden = true;
    appSection.hidden = false;
    userEmailSpan.textContent = getUserEmail() || 'Utilisateur connecté';
    loadTasks();
  } else {
    authSection.hidden = false;
    appSection.hidden = true;
    authError.textContent = '';
  }
}

// Wrapper fetch qui ajoute automatiquement le token JWT
async function apiFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${getToken()}`
  };
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    clearSession();
    throw new Error('Session expirée.');
  }
  return res;
}

// Onglets Connexion / Inscription
tabLogin.addEventListener('click', () => {
  authMode = 'login';
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  authSubmit.textContent = 'Se connecter';
  authError.textContent = '';
});

tabRegister.addEventListener('click', () => {
  authMode = 'register';
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  authSubmit.textContent = "S'inscrire";
  authError.textContent = '';
});

// Envoi du formulaire de connexion / inscription
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.textContent = '';

  const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: authEmail.value.trim(),
      password: authPassword.value
    })
  });

  const data = await res.json();
  if (!res.ok) {
    authError.textContent = data.error || 'Une erreur est survenue.';
    return;
  }

  saveSession(data.token, data.user.email);
  authPassword.value = '';
  updateView();
});

// Déconnexion
logoutBtn.addEventListener('click', () => {
  clearSession();
});

// Mettre à jour les 3 compteurs
function updateStats() {
  const total = allTasks.length;
  const done = allTasks.filter((t) => t.status === 'done').length;
  countTotal.textContent = total;
  countTodo.textContent = total - done;
  countDone.textContent = done;
}

// Afficher les tâches selon le filtre et la recherche
function renderTasks() {
  updateStats();

  const selectedPriority = filterPrioritySelect.value;
const sortBy = sortBySelect.value;

const filtered = allTasks
  .filter((task) => {
    const matchesFilter =
      currentFilter === 'todo'
        ? task.status !== 'done'
        : currentFilter === 'done'
        ? task.status === 'done'
        : true;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery);
    const matchesPriority =
      selectedPriority === 'all' || (task.priority || 'medium') === selectedPriority;
    return matchesFilter && matchesSearch && matchesPriority;
  })
  .sort((a, b) => {
    if (sortBy === 'priority') {
      const pa = PRIORITY_ORDER[a.priority || 'medium'] || 2;
      const pb = PRIORITY_ORDER[b.priority || 'medium'] || 2;
      return pa - pb;
    }
    if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1; // Tâches sans date à la fin
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    return a.id - b.id; // Ordre d'ajout par défaut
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

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn-small btn-toggle';
    toggleBtn.textContent = task.status === 'done' ? 'Réouvrir' : 'Terminer';
    toggleBtn.onclick = async () => {
      const newStatus = task.status === 'done' ? 'todo' : 'done';
      await apiFetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      loadTasks();
    };

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-small btn-edit';
    editBtn.textContent = 'Modifier';
    editBtn.onclick = () => {
    editIdInput.value = task.id;
    editTitleInput.value = task.title;
    editPriorityInput.value = task.priority || 'medium';
    editDueDateInput.value = task.dueDate || '';
    editModal.hidden = false;
    editTitleInput.focus();
};

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-small btn-delete';
    deleteBtn.textContent = 'Supprimer';
    deleteBtn.onclick = async () => {
      await apiFetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      loadTasks();
    };

    actions.append(toggleBtn, editBtn, deleteBtn);
    li.append(info, actions);
    taskList.appendChild(li);
  });
}

async function loadTasks() {
  try {
    const res = await apiFetch('/api/tasks');
    allTasks = await res.json();
    renderTasks();
  } catch {
    // Session expirée déjà gérée dans apiFetch
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderTasks();
});

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  const priority = taskPriorityInput.value;
  const dueDate = taskDueDateInput.value || null;
  if (!title) return;

  await apiFetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, priority, dueDate })
  });

  taskTitleInput.value = '';
  taskPriorityInput.value = 'medium';
  taskDueDateInput.value = '';
  loadTasks();
});
filterPrioritySelect.addEventListener('change', renderTasks);
sortBySelect.addEventListener('change', renderTasks);

// Fermer la modale d'édition
editCancelBtn.addEventListener('click', () => {
  editModal.hidden = true;
});

editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    editModal.hidden = true;
  }
});

// Enregistrer la modification complète (titre, priorité, échéance)
editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editIdInput.value;
  const title = editTitleInput.value.trim();
  const priority = editPriorityInput.value;
  const dueDate = editDueDateInput.value || null;
  if (!title) return;

  await apiFetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, priority, dueDate })
  });

  editModal.hidden = true;
  loadTasks();
});
// Vérifier si l'utilisateur est déjà connecté au chargement
updateView();