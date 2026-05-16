import { describe, it, expect, beforeEach } from 'vitest';
import {
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  getRemainingCount,
  saveTodos,
  loadTodos,
  renderTodos,
} from './app.js';

beforeEach(() => {
  localStorage.clear();
});

describe('createTodo', () => {
  it('creates a todo with trimmed text and completed=false', () => {
    const todo = createTodo('  Buy milk  ');
    expect(todo.text).toBe('Buy milk');
    expect(todo.completed).toBe(false);
    expect(typeof todo.id).toBe('string');
    expect(todo.id.length).toBeGreaterThan(0);
  });

  it('assigns unique ids to successive todos', () => {
    const a = createTodo('a');
    const b = createTodo('b');
    expect(a.id).not.toBe(b.id);
  });
});

describe('addTodo', () => {
  it('appends a new todo to the list', () => {
    const result = addTodo([], 'Walk the dog');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Walk the dog');
  });

  it('returns the original array unchanged for blank input', () => {
    const original = [];
    expect(addTodo(original, '')).toBe(original);
    expect(addTodo(original, '   ')).toBe(original);
  });

  it('does not mutate the original array', () => {
    const original = [createTodo('existing')];
    addTodo(original, 'new item');
    expect(original).toHaveLength(1);
  });
});

describe('toggleTodo', () => {
  it('marks an incomplete todo as complete', () => {
    const todos = [createTodo('task')];
    const toggled = toggleTodo(todos, todos[0].id);
    expect(toggled[0].completed).toBe(true);
  });

  it('marks a complete todo back to incomplete', () => {
    const todos = [{ ...createTodo('task'), completed: true }];
    const toggled = toggleTodo(todos, todos[0].id);
    expect(toggled[0].completed).toBe(false);
  });

  it('only toggles the targeted todo', () => {
    const todos = [createTodo('a'), createTodo('b')];
    const toggled = toggleTodo(todos, todos[0].id);
    expect(toggled[0].completed).toBe(true);
    expect(toggled[1].completed).toBe(false);
  });

  it('returns list unchanged when id is not found', () => {
    const todos = [createTodo('a')];
    const result = toggleTodo(todos, 'nonexistent-id');
    expect(result[0].completed).toBe(false);
  });
});

describe('deleteTodo', () => {
  it('removes the todo with the given id', () => {
    const todos = [createTodo('a'), createTodo('b')];
    const result = deleteTodo(todos, todos[0].id);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('b');
  });

  it('returns the full list when id is not found', () => {
    const todos = [createTodo('a')];
    const result = deleteTodo(todos, 'ghost-id');
    expect(result).toHaveLength(1);
  });

  it('returns empty array when the only todo is deleted', () => {
    const todos = [createTodo('only')];
    expect(deleteTodo(todos, todos[0].id)).toHaveLength(0);
  });
});

describe('getRemainingCount', () => {
  it('counts only incomplete todos', () => {
    const todos = [
      { ...createTodo('a'), completed: false },
      { ...createTodo('b'), completed: true },
      { ...createTodo('c'), completed: false },
    ];
    expect(getRemainingCount(todos)).toBe(2);
  });

  it('returns 0 for an empty list', () => {
    expect(getRemainingCount([])).toBe(0);
  });

  it('returns 0 when all todos are complete', () => {
    const todos = [
      { ...createTodo('a'), completed: true },
      { ...createTodo('b'), completed: true },
    ];
    expect(getRemainingCount(todos)).toBe(0);
  });
});

describe('saveTodos / loadTodos', () => {
  it('round-trips todos through localStorage', () => {
    const todos = [createTodo('persisted task')];
    saveTodos(todos);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].text).toBe('persisted task');
    expect(loaded[0].completed).toBe(false);
  });

  it('loadTodos returns [] when storage is empty', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('loadTodos returns [] when storage contains invalid JSON', () => {
    localStorage.setItem('zhp4_todos', 'not-valid-json{{{');
    expect(loadTodos()).toEqual([]);
  });

  it('overwrites previous data on successive saves', () => {
    saveTodos([createTodo('first')]);
    saveTodos([createTodo('second'), createTodo('third')]);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].text).toBe('second');
  });
});

describe('renderTodos', () => {
  it('renders one list item per todo', () => {
    const listEl = document.createElement('ul');
    const countEl = document.createElement('span');
    const todos = [createTodo('alpha'), createTodo('beta')];
    renderTodos(todos, listEl, countEl);
    expect(listEl.querySelectorAll('li')).toHaveLength(2);
  });

  it('adds "completed" class to completed todos', () => {
    const listEl = document.createElement('ul');
    const countEl = document.createElement('span');
    const todos = [{ ...createTodo('done'), completed: true }];
    renderTodos(todos, listEl, countEl);
    expect(listEl.querySelector('li').classList.contains('completed')).toBe(true);
  });

  it('updates the count element with remaining items', () => {
    const listEl = document.createElement('ul');
    const countEl = document.createElement('span');
    const todos = [
      { ...createTodo('a'), completed: false },
      { ...createTodo('b'), completed: true },
    ];
    renderTodos(todos, listEl, countEl);
    expect(countEl.textContent).toBe('1 item left');
  });

  it('uses plural "items" when count is not 1', () => {
    const listEl = document.createElement('ul');
    const countEl = document.createElement('span');
    renderTodos([createTodo('x'), createTodo('y')], listEl, countEl);
    expect(countEl.textContent).toBe('2 items left');
  });

  it('clears previous render before re-rendering', () => {
    const listEl = document.createElement('ul');
    const countEl = document.createElement('span');
    renderTodos([createTodo('first')], listEl, countEl);
    renderTodos([createTodo('second'), createTodo('third')], listEl, countEl);
    expect(listEl.querySelectorAll('li')).toHaveLength(2);
  });
});
