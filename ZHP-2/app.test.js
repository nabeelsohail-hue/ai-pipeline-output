import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  getRemainingCount,
  saveTodos,
  loadTodos,
} from './app.js';

// ---------------------------------------------------------------------------
// createTodo
// ---------------------------------------------------------------------------
describe('createTodo', () => {
  it('creates a todo with the given text trimmed', () => {
    const todo = createTodo('  Buy milk  ');
    expect(todo.text).toBe('Buy milk');
  });

  it('sets completed to false by default', () => {
    const todo = createTodo('Task');
    expect(todo.completed).toBe(false);
  });

  it('generates a unique id for each todo', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    expect(a.id).toBeTruthy();
    expect(a.id).not.toBe(b.id);
  });

  it('records a numeric createdAt timestamp', () => {
    const before = Date.now();
    const todo = createTodo('Task');
    const after = Date.now();
    expect(todo.createdAt).toBeGreaterThanOrEqual(before);
    expect(todo.createdAt).toBeLessThanOrEqual(after);
  });
});

// ---------------------------------------------------------------------------
// addTodo
// ---------------------------------------------------------------------------
describe('addTodo', () => {
  it('appends a new todo to the list', () => {
    const result = addTodo([], 'First task');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('First task');
  });

  it('does not mutate the original array', () => {
    const original = [];
    const result = addTodo(original, 'Task');
    expect(original).toHaveLength(0);
    expect(result).toHaveLength(1);
  });

  it('returns the same array when text is empty', () => {
    const todos = [createTodo('Existing')];
    const result = addTodo(todos, '');
    expect(result).toBe(todos);
  });

  it('returns the same array when text is whitespace only', () => {
    const todos = [];
    const result = addTodo(todos, '   ');
    expect(result).toBe(todos);
  });

  it('trims whitespace from the added todo text', () => {
    const result = addTodo([], '  hello  ');
    expect(result[0].text).toBe('hello');
  });
});

// ---------------------------------------------------------------------------
// toggleTodo
// ---------------------------------------------------------------------------
describe('toggleTodo', () => {
  it('marks an incomplete todo as completed', () => {
    const todos = [createTodo('Task')];
    const result = toggleTodo(todos, todos[0].id);
    expect(result[0].completed).toBe(true);
  });

  it('marks a completed todo as incomplete', () => {
    const todos = [{ ...createTodo('Task'), completed: true }];
    const result = toggleTodo(todos, todos[0].id);
    expect(result[0].completed).toBe(false);
  });

  it('only toggles the targeted todo, leaving others unchanged', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    const result = toggleTodo([a, b], a.id);
    expect(result[0].completed).toBe(true);
    expect(result[1].completed).toBe(false);
  });

  it('returns a new array and does not mutate the original', () => {
    const todos = [createTodo('Task')];
    const result = toggleTodo(todos, todos[0].id);
    expect(result).not.toBe(todos);
    expect(todos[0].completed).toBe(false);
  });

  it('leaves the array unchanged when id does not exist', () => {
    const todos = [createTodo('Task')];
    const result = toggleTodo(todos, 'nonexistent-id');
    expect(result[0].completed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// deleteTodo
// ---------------------------------------------------------------------------
describe('deleteTodo', () => {
  it('removes the todo with the given id', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    const result = deleteTodo([a, b], a.id);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(b.id);
  });

  it('returns a new array and does not mutate the original', () => {
    const todos = [createTodo('Task')];
    const result = deleteTodo(todos, todos[0].id);
    expect(result).not.toBe(todos);
    expect(todos).toHaveLength(1);
  });

  it('returns the same-length array when id does not exist', () => {
    const todos = [createTodo('Task')];
    const result = deleteTodo(todos, 'no-such-id');
    expect(result).toHaveLength(1);
  });

  it('returns an empty array when the only todo is deleted', () => {
    const todo = createTodo('Only');
    const result = deleteTodo([todo], todo.id);
    expect(result).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// getRemainingCount
// ---------------------------------------------------------------------------
describe('getRemainingCount', () => {
  it('returns 0 for an empty list', () => {
    expect(getRemainingCount([])).toBe(0);
  });

  it('counts only incomplete todos', () => {
    const todos = [
      { ...createTodo('A'), completed: false },
      { ...createTodo('B'), completed: true },
      { ...createTodo('C'), completed: false },
    ];
    expect(getRemainingCount(todos)).toBe(2);
  });

  it('returns 0 when all todos are completed', () => {
    const todos = [
      { ...createTodo('A'), completed: true },
      { ...createTodo('B'), completed: true },
    ];
    expect(getRemainingCount(todos)).toBe(0);
  });

  it('returns the full count when no todos are completed', () => {
    const todos = [createTodo('A'), createTodo('B'), createTodo('C')];
    expect(getRemainingCount(todos)).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// saveTodos / loadTodos  (localStorage round-trip via jsdom)
// ---------------------------------------------------------------------------
describe('saveTodos / loadTodos', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists todos and reloads them correctly', () => {
    const todos = [createTodo('Persisted task')];
    saveTodos(todos);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].text).toBe('Persisted task');
    expect(loaded[0].completed).toBe(false);
  });

  it('returns an empty array when localStorage is empty', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('returns an empty array when stored data is corrupt JSON', () => {
    localStorage.setItem('zhp2_todos', '{not valid json}');
    expect(loadTodos()).toEqual([]);
  });

  it('preserves the completed state through a save/load cycle', () => {
    const todos = [{ ...createTodo('Done'), completed: true }];
    saveTodos(todos);
    const loaded = loadTodos();
    expect(loaded[0].completed).toBe(true);
  });

  it('overwrites previously saved todos on subsequent saves', () => {
    saveTodos([createTodo('Old')]);
    saveTodos([createTodo('New1'), createTodo('New2')]);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].text).toBe('New1');
  });
});
