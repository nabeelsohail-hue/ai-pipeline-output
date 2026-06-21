const STORAGE_KEY = 'zhp-todos';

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

export function countRemaining(todos) {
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
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

// Attach to window for non-module browser contexts
if (typeof window !== 'undefined') {
  window.TodoApp = { createTodo, addTodo, toggleTodo, deleteTodo, countRemaining, saveTodos, loadTodos };
}

// --- DOM rendering (runs only in browser with a #app element) ---
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');
    if (!app) return;

    let todos = loadTodos();

    function render() {
      const remaining = countRemaining(todos);
      const hasTodos = todos.length > 0;

      app.innerHTML = `
        <header class="header">
          <h1>Todo</h1>
          <span class="badge" aria-label="${remaining} items remaining">${remaining} remaining</span>
        </header>

        <form class="add-form" id="add-form" aria-label="Add todo">
          <input
            id="todo-input"
            class="add-input"
            type="text"
            placeholder="What needs to be done?"
            maxlength="200"
            autocomplete="off"
            aria-label="New todo text"
          />
          <button class="add-btn" type="submit" aria-label="Add todo">Add</button>
        </form>

        <ul class="todo-list" aria-label="Todo list" role="list">
          ${hasTodos ? todos.map(renderItem).join('') : '<li class="empty-state">No todos yet. Add one above!</li>'}
        </ul>

        ${hasTodos ? `
        <footer class="footer">
          <span>${todos.length} ${todos.length === 1 ? 'item' : 'items'} total</span>
          ${todos.some(t => t.completed) ? `<button class="clear-btn" id="clear-completed">Clear completed</button>` : ''}
        </footer>` : ''}
      `;

      document.getElementById('add-form').addEventListener('submit', handleAdd);

      document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          todos = toggleTodo(todos, btn.dataset.id);
          saveTodos(todos);
          render();
        });
      });

      document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          todos = deleteTodo(todos, btn.dataset.id);
          saveTodos(todos);
          render();
        });
      });

      const clearBtn = document.getElementById('clear-completed');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          todos = todos.filter(t => !t.completed);
          saveTodos(todos);
          render();
        });
      }

      // Re-focus input after render
      const input = document.getElementById('todo-input');
      if (document.activeElement === document.body) input.focus();
    }

    function renderItem(todo) {
      return `
        <li class="todo-item${todo.completed ? ' completed' : ''}" data-id="${todo.id}" role="listitem">
          <button
            class="toggle-btn"
            data-id="${todo.id}"
            aria-label="${todo.completed ? 'Mark incomplete' : 'Mark complete'}: ${escapeHtml(todo.text)}"
            aria-pressed="${todo.completed}"
          >
            <span class="check-icon" aria-hidden="true">${todo.completed ? checkIcon() : circleIcon()}</span>
          </button>
          <span class="todo-text">${escapeHtml(todo.text)}</span>
          <button
            class="delete-btn"
            data-id="${todo.id}"
            aria-label="Delete: ${escapeHtml(todo.text)}"
          >
            <span aria-hidden="true">${trashIcon()}</span>
          </button>
        </li>
      `;
    }

    function handleAdd(e) {
      e.preventDefault();
      const input = document.getElementById('todo-input');
      const text = input.value;
      if (!text.trim()) {
        input.classList.add('shake');
        input.addEventListener('animationend', () => input.classList.remove('shake'), { once: true });
        return;
      }
      todos = addTodo(todos, text);
      saveTodos(todos);
      input.value = '';
      render();
      document.getElementById('todo-input').focus();
    }

    function escapeHtml(str) {
      return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function checkIcon() {
      return `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.15" stroke="currentColor" stroke-width="1.5"/>
        <path d="M6 10l3 3 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }

    function circleIcon() {
      return `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.5"/>
      </svg>`;
    }

    function trashIcon() {
      return `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }

    render();
  });
}
