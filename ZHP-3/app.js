const STORAGE_KEY = 'zhp3_todos';

let _nextId = Date.now();

export function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function addTodo(todos, text) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id: _nextId++, text: trimmed, done: false }];
}

export function toggleTodo(todos, id) {
  return todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
}

export function deleteTodo(todos, id) {
  return todos.filter(t => t.id !== id);
}

export function getRemainingCount(todos) {
  return todos.filter(t => !t.done).length;
}

// Attach to window for browser use without bundler
if (typeof window !== 'undefined') {
  window.TodoApp = { loadTodos, saveTodos, addTodo, toggleTodo, deleteTodo, getRemainingCount };
}
