const STORAGE_KEY = 'zhp4_todos';

export function createTodo(text) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  };
}

export function addTodo(todos, text) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, createTodo(trimmed)];
}

export function toggleTodo(todos, id) {
  return todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
}

export function deleteTodo(todos, id) {
  return todos.filter(t => t.id !== id);
}

export function getRemainingCount(todos) {
  return todos.filter(t => !t.completed).length;
}

export function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function renderTodos(todos, listEl, countEl) {
  countEl.textContent = `${getRemainingCount(todos)} item${getRemainingCount(todos) !== 1 ? 's' : ''} left`;

  listEl.innerHTML = '';
  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`);

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    const btn = document.createElement('button');
    btn.className = 'delete-btn';
    btn.textContent = '×';
    btn.setAttribute('aria-label', `Delete "${todo.text}"`);

    li.append(checkbox, span, btn);
    listEl.appendChild(li);
  });
}

// Attach to window for browser use without import
if (typeof window !== 'undefined') {
  Object.assign(window, {
    createTodo,
    addTodo,
    toggleTodo,
    deleteTodo,
    getRemainingCount,
    saveTodos,
    loadTodos,
    renderTodos,
  });
}
