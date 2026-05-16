import { describe, it, expect, beforeEach } from 'vitest';
import { addTodo, toggleTodo, deleteTodo, getRemainingCount, loadTodos, saveTodos } from './app.js';

// ─── addTodo ────────────────────────────────────────────────────────────────

describe('addTodo', () => {
  it('appends a new todo with trimmed text and done:false', () => {
    const result = addTodo([], 'Buy milk');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Buy milk');
    expect(result[0].done).toBe(false);
    expect(typeof result[0].id).toBe('number');
  });

  it('trims leading and trailing whitespace', () => {
    const result = addTodo([], '  walk the dog  ');
    expect(result[0].text).toBe('walk the dog');
  });

  it('returns the original array unchanged when text is empty', () => {
    const todos = [{ id: 1, text: 'existing', done: false }];
    const result = addTodo(todos, '');
    expect(result).toBe(todos);
  });

  it('returns the original array unchanged when text is whitespace-only', () => {
    const todos = [];
    const result = addTodo(todos, '   ');
    expect(result).toBe(todos);
  });

  it('does not mutate the original array', () => {
    const todos = [{ id: 1, text: 'first', done: false }];
    const result = addTodo(todos, 'second');
    expect(todos).toHaveLength(1);
    expect(result).toHaveLength(2);
  });

  it('assigns unique ids to successive todos', () => {
    const a = addTodo([], 'first');
    const b = addTodo(a, 'second');
    expect(b[0].id).not.toBe(b[1].id);
  });
});

// ─── toggleTodo ─────────────────────────────────────────────────────────────

describe('toggleTodo', () => {
  it('marks an incomplete todo as done', () => {
    const todos = [{ id: 1, text: 'task', done: false }];
    const result = toggleTodo(todos, 1);
    expect(result[0].done).toBe(true);
  });

  it('marks a completed todo as incomplete', () => {
    const todos = [{ id: 1, text: 'task', done: true }];
    const result = toggleTodo(todos, 1);
    expect(result[0].done).toBe(false);
  });

  it('only toggles the targeted todo, leaving others unchanged', () => {
    const todos = [
      { id: 1, text: 'a', done: false },
      { id: 2, text: 'b', done: false },
    ];
    const result = toggleTodo(todos, 1);
    expect(result[0].done).toBe(true);
    expect(result[1].done).toBe(false);
  });

  it('returns all todos unchanged when id does not match', () => {
    const todos = [{ id: 1, text: 'a', done: false }];
    const result = toggleTodo(todos, 999);
    expect(result[0].done).toBe(false);
  });

  it('does not mutate the original array', () => {
    const todos = [{ id: 1, text: 'a', done: false }];
    toggleTodo(todos, 1);
    expect(todos[0].done).toBe(false);
  });
});

// ─── deleteTodo ─────────────────────────────────────────────────────────────

describe('deleteTodo', () => {
  it('removes the todo with the given id', () => {
    const todos = [
      { id: 1, text: 'a', done: false },
      { id: 2, text: 'b', done: false },
    ];
    const result = deleteTodo(todos, 1);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('returns an empty array when deleting the only item', () => {
    const todos = [{ id: 1, text: 'a', done: false }];
    const result = deleteTodo(todos, 1);
    expect(result).toHaveLength(0);
  });

  it('returns the same-length array when id does not exist', () => {
    const todos = [{ id: 1, text: 'a', done: false }];
    const result = deleteTodo(todos, 999);
    expect(result).toHaveLength(1);
  });

  it('handles deletion from an empty array gracefully', () => {
    const result = deleteTodo([], 1);
    expect(result).toEqual([]);
  });

  it('does not mutate the original array', () => {
    const todos = [{ id: 1, text: 'a', done: false }];
    deleteTodo(todos, 1);
    expect(todos).toHaveLength(1);
  });
});

// ─── getRemainingCount ───────────────────────────────────────────────────────

describe('getRemainingCount', () => {
  it('returns 0 for an empty list', () => {
    expect(getRemainingCount([])).toBe(0);
  });

  it('counts only incomplete todos', () => {
    const todos = [
      { id: 1, text: 'a', done: false },
      { id: 2, text: 'b', done: true },
      { id: 3, text: 'c', done: false },
    ];
    expect(getRemainingCount(todos)).toBe(2);
  });

  it('returns 0 when all todos are complete', () => {
    const todos = [
      { id: 1, text: 'a', done: true },
      { id: 2, text: 'b', done: true },
    ];
    expect(getRemainingCount(todos)).toBe(0);
  });

  it('returns the full count when no todos are complete', () => {
    const todos = [
      { id: 1, text: 'a', done: false },
      { id: 2, text: 'b', done: false },
    ];
    expect(getRemainingCount(todos)).toBe(2);
  });
});

// ─── loadTodos / saveTodos ───────────────────────────────────────────────────

describe('saveTodos / loadTodos', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips todos through localStorage', () => {
    const todos = [{ id: 1, text: 'persisted', done: false }];
    saveTodos(todos);
    expect(loadTodos()).toEqual(todos);
  });

  it('returns an empty array when localStorage has no entry', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('returns an empty array when localStorage contains invalid JSON', () => {
    localStorage.setItem('zhp3_todos', 'not-json{{{');
    expect(loadTodos()).toEqual([]);
  });

  it('persists the done state correctly', () => {
    const todos = [
      { id: 1, text: 'a', done: true },
      { id: 2, text: 'b', done: false },
    ];
    saveTodos(todos);
    const loaded = loadTodos();
    expect(loaded[0].done).toBe(true);
    expect(loaded[1].done).toBe(false);
  });

  it('overwrites previous data on subsequent saves', () => {
    saveTodos([{ id: 1, text: 'old', done: false }]);
    saveTodos([{ id: 2, text: 'new', done: false }]);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].text).toBe('new');
  });
});
