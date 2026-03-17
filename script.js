const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('todo-list');
const count = document.getElementById('count');
const clearBtn = document.getElementById('clear-btn');
const progress = document.getElementById('progress-bar');
const tabs = document.querySelectorAll('[data-filter]');
const empty = document.getElementById('empty');

const STORAGE_KEY = 'todo-aesthetic-pink-v1';
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let currentFilter = 'all';
let editingId = null;

if (!todos.length) {
  todos = [
    { id: crypto.randomUUID(), text: 'Bangun pagi jam 05:30', done: false },
    { id: crypto.randomUUID(), text: 'Minum air putih 2 gelas', done: false },
    { id: crypto.randomUUID(), text: 'Meditasi 10 menit', done: false },
    { id: crypto.randomUUID(), text: 'Olahraga ringan 15 menit', done: false },
    { id: crypto.randomUUID(), text: 'Sarapan sehat', done: false },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function updateStats() {
  const done = todos.filter((t) => t.done).length;
  const total = todos.length;
  count.textContent = `${total} tugas • ${done} selesai`;
  const ratio = total ? Math.round((done / total) * 100) : 0;
  progress.style.width = `${ratio}%`;
}

function renderList() {
  const visible = todos.filter((t) => {
    if (currentFilter === 'active') return !t.done;
    if (currentFilter === 'done') return t.done;
    return true;
  });

  list.innerHTML = '';

  if (!visible.length) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  visible.forEach((todo) => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.done ? 'done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => {
      todo.done = checkbox.checked;
      saveTodos();
      updateStats();
      renderList();
    });
    li.appendChild(checkbox);

    const label = document.createElement('label');
    label.className = todo.done ? 'done' : '';

    if (editingId === todo.id) {
      const editInput = document.createElement('input');
      editInput.value = todo.text;
      editInput.style.width = '100%';
      editInput.style.borderRadius = '8px';
      editInput.style.background = 'rgba(255,255,255,0.08)';
      editInput.style.color = '#fff';
      editInput.style.border = '1px solid rgba(255,255,255,0.2)';
      editInput.style.padding = '6px 8px';
      editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const value = editInput.value.trim();
          if (value) {
            todo.text = value;
            editingId = null;
            saveTodos();
            renderList();
          }
        }
        if (e.key === 'Escape') {
          editingId = null;
          renderList();
        }
      });
      label.appendChild(editInput);
      editInput.focus();
    } else {
      label.textContent = todo.text;
    }
    li.appendChild(label);

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    if (editingId === todo.id) {
      const saveButton = document.createElement('button');
      saveButton.className = 'save';
      saveButton.textContent = 'Simpan';
      saveButton.addEventListener('click', () => {
        const text = label.querySelector('input')?.value.trim();
        if (text) {
          todo.text = text;
        }
        editingId = null;
        saveTodos();
        renderList();
      });
      actions.appendChild(saveButton);
    } else {
      const editButton = document.createElement('button');
      editButton.textContent = 'Edit';
      editButton.addEventListener('click', () => {
        editingId = todo.id;
        renderList();
      });
      actions.appendChild(editButton);
    }

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Hapus';
    deleteButton.className = 'delete';
    deleteButton.addEventListener('click', () => {
      todos = todos.filter((item) => item.id !== todo.id);
      saveTodos();
      updateStats();
      renderList();
    });
    actions.appendChild(deleteButton);

    li.appendChild(actions);
    list.appendChild(li);
  });
}

function render() {
  updateStats();
  renderList();
}

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = '';
  saveTodos();
  render();
}

addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });
clearBtn.addEventListener('click', () => {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
});

tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabs.forEach((k) => k.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

render();
