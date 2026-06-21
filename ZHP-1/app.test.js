import { describe, it, expect, beforeEach } from 'vitest';
import { createTodo, addTodo, toggleTodo, deleteTodo, countRemaining, saveTodos, loadTodos } from './app.js';

// ─── createTodo ───────────────────────────────────────────────────────────────

describe('createTodo', () => {
  it('returns an object with the expected shape', () => {
    const todo = createTodo('Buy milk');
    expect(todo).toMatchObject({ text: 'Buy milk', completed: false });
    expect(typeof todo.id).toBe('string');
    expect(todo.id.length).toBeGreaterThan(0);
    expect(typeof todo.createdAt).toBe('number');
  });

  it('trims leading and trailing whitespace from text', () => {
    const todo = createTodo('  hello  ');
    expect(todo.text).toBe('hello');
  });

  it('generates unique ids for separate calls', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    expect(a.id).not.toBe(b.id);
  });
});

// ─── addTodo ──────────────────────────────────────────────────────────────────

describe('addTodo', () => {
  it('appends a new todo to an empty list', () => {
    const result = addTodo([], 'Write tests');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Write tests');
  });

  it('does not mutate the original array', () => {
    const original = [];
    addTodo(original, 'X');
    expect(original).toHaveLength(0);
  });

  it('returns the same array reference when text is empty', () => {
    const todos = [createTodo('Existing')];
    const result = addTodo(todos, '');
    expect(result).toBe(todos);
  });

  it('returns the same array reference when text is only whitespace', () => {
    const todos = [createTodo('Existing')];
    const result = addTodo(todos, '   ');
    expect(result).toBe(todos);
  });

  it('trims whitespace before adding', () => {
    const result = addTodo([], '  trimmed  ');
    expect(result[0].text).toBe('trimmed');
  });
});

// ─── toggleTodo ───────────────────────────────────────────────────────────────

describe('toggleTodo', () => {
  it('marks an incomplete todo as completed', () => {
    const todo = createTodo('Task');
    const result = toggleTodo([todo], todo.id);
    expect(result[0].completed).toBe(true);
  });

  it('marks a completed todo as incomplete', () => {
    const todo = { ...createTodo('Task'), completed: true };
    const result = toggleTodo([todo], todo.id);
    expect(result[0].completed).toBe(false);
  });

  it('only toggles the matched todo, leaving others unchanged', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    const result = toggleTodo([a, b], a.id);
    expect(result[0].completed).toBe(true);
    expect(result[1].completed).toBe(false);
  });

  it('returns list unchanged when id does not exist', () => {
    const todo = createTodo('Task');
    const result = toggleTodo([todo], 'nonexistent-id');
    expect(result[0].completed).toBe(false);
  });

  it('does not mutate the original array', () => {
    const todo = createTodo('Task');
    const original = [todo];
    toggleTodo(original, todo.id);
    expect(original[0].completed).toBe(false);
  });
});

// ─── deleteTodo ───────────────────────────────────────────────────────────────

describe('deleteTodo', () => {
  it('removes the todo with the matching id', () => {
    const a = createTodo('A');
    const b = createTodo('B');
    const result = deleteTodo([a, b], a.id);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(b.id);
  });

  it('returns an empty array when the only todo is deleted', () => {
    const todo = createTodo('Only');
    const result = deleteTodo([todo], todo.id);
    expect(result).toHaveLength(0);
  });

  it('returns the same items when id does not match', () => {
    const todo = createTodo('Task');
    const result = deleteTodo([todo], 'no-such-id');
    expect(result).toHaveLength(1);
  });

  it('does not mutate the original array', () => {
    const todo = createTodo('Task');
    const original = [todo];
    deleteTodo(original, todo.id);
    expect(original).toHaveLength(1);
  });
});

// ─── countRemaining ───────────────────────────────────────────────────────────

describe('countRemaining', () => {
  it('returns 0 for an empty list', () => {
    expect(countRemaining([])).toBe(0);
  });

  it('counts only incomplete todos', () => {
    const todos = [
      createTodo('A'),
      { ...createTodo('B'), completed: true },
      createTodo('C'),
    ];
    expect(countRemaining(todos)).toBe(2);
  });

  it('returns 0 when all todos are completed', () => {
    const todos = [
      { ...createTodo('A'), completed: true },
      { ...createTodo('B'), completed: true },
    ];
    expect(countRemaining(todos)).toBe(0);
  });

  it('returns full length when no todos are completed', () => {
    const todos = [createTodo('A'), createTodo('B'), createTodo('C')];
    expect(countRemaining(todos)).toBe(3);
  });
});

// ─── saveTodos / loadTodos ────────────────────────────────────────────────────

describe('saveTodos / loadTodos', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips todos through localStorage', () => {
    const todos = [createTodo('Persist me')];
    saveTodos(todos);
    const loaded = loadTodos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].text).toBe('Persist me');
    expect(loaded[0].completed).toBe(false);
  });

  it('loadTodos returns an empty array when nothing is stored', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('loadTodos returns an empty array for corrupted JSON', () => {
    localStorage.setItem('zhp-todos', '{not valid json}');
    expect(loadTodos()).toEqual([]);
  });

  it('loadTodos returns an empty array when stored value is not an array', () => {
    localStorage.setItem('zhp-todos', JSON.stringify({ key: 'value' }));
    expect(loadTodos()).toEqual([]);
  });

  it('preserves completed state across save/load cycle', () => {
    const todo = { ...createTodo('Done'), completed: true };
    saveTodos([todo]);
    const [loaded] = loadTodos();
    expect(loaded.completed).toBe(true);
  });
});
