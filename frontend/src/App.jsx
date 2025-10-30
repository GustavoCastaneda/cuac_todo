import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const getEndpoint = (path) => `${API_BASE}${path}`;

const TaskItem = ({ task, onComplete }) => {
  const handleChange = () => {
    if (!task.completed) {
      onComplete(task.id);
    }
  };

  return (
    <li>
      <div className={`task-title ${task.completed ? 'completed' : ''}`}>
        <input type="checkbox" checked={task.completed} onChange={handleChange} />
        <span>{task.title}</span>
      </div>
      <small>{new Date(task.created_at).toLocaleString()}</small>
    </li>
  );
};

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => a.id - b.id);
  }, [tasks]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(getEndpoint('/tasks'));
      if (!response.ok) {
        throw new Error('No se pudieron obtener las tareas');
      }
      const data = await response.json();
      setTasks(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!newTitle.trim()) {
      setError('El título no puede estar vacío');
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(getEndpoint('/tasks'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() })
      });

      if (!response.ok) {
        throw new Error('No se pudo crear la tarea');
      }

      const task = await response.json();
      setTasks((prev) => [...prev, task]);
      setNewTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async (taskId) => {
    try {
      const response = await fetch(getEndpoint(`/tasks/${taskId}`), {
        method: 'PUT'
      });

      if (!response.ok) {
        throw new Error('No se pudo completar la tarea');
      }

      const updatedTask = await response.json();
      setTasks((prev) => prev.map((task) => (task.id === taskId ? updatedTask : task)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main>
      <h1>Gestor de tareas</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nueva tarea"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
        />
        <button type="submit" disabled={isLoading}>
          Añadir
        </button>
      </form>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}
      {isLoading && <p>Cargando...</p>}

      <ul>
        {sortedTasks.map((task) => (
          <TaskItem key={task.id} task={task} onComplete={handleComplete} />
        ))}
      </ul>
    </main>
  );
};

export default App;
