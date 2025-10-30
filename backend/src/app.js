const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.post('/tasks', (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const task = db.createTask(title.trim());
  return res.status(201).json(task);
});

app.get('/tasks', (req, res) => {
  const tasks = db.getTasks();
  return res.json(tasks);
});

app.put('/tasks/:id', (req, res) => {
  const { id } = req.params;

  const task = db.completeTask(Number(id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  return res.json(task);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
