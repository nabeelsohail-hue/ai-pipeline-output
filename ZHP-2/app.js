const STORAGE_KEY = 'zhp2_todos';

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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (_) {}
}

export function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

// Attach to window for browser use without bundler
if (typeof window !== 'undefined') {
  window.TodoApp = { createTodo, addTodo, toggleTodo, deleteTodo, getRemainingCount, saveTodos, loadTodos };
}
