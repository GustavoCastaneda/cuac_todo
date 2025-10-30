const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const databasePath = process.env.DATABASE_PATH || path.join(__dirname, '..', 'tasks.db');
const schemaPath = path.join(__dirname, '..', 'schema.sql');

const db = new Database(databasePath);

const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schemaSql);

const serializeTask = (row) => ({
  id: row.id,
  title: row.title,
  completed: Boolean(row.completed),
  created_at: row.created_at
});

const createTask = (title) => {
  const stmt = db.prepare('INSERT INTO tasks (title) VALUES (?)');
  const result = stmt.run(title);
  return getTaskById(result.lastInsertRowid);
};

const getTasks = () => {
  const rows = db.prepare('SELECT id, title, completed, created_at FROM tasks ORDER BY id ASC').all();
  return rows.map(serializeTask);
};

const getTaskById = (id) => {
  const row = db.prepare('SELECT id, title, completed, created_at FROM tasks WHERE id = ?').get(id);
  return row ? serializeTask(row) : null;
};

const completeTask = (id) => {
  const stmt = db.prepare('UPDATE tasks SET completed = 1 WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0 ? getTaskById(id) : null;
};

const clearTasks = () => {
  db.prepare('DELETE FROM tasks').run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name='tasks'").run();
};

module.exports = {
  createTask,
  getTasks,
  completeTask,
  clearTasks,
  getTaskById
};
