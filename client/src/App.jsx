import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { tasksApi } from './services/api.js';
import { createTaskSocket } from './services/socket.js';
import AuthPage from './components/AuthPage.jsx';
import Navbar from './components/Navbar.jsx';
import ProgressTracker from './components/ProgressTracker.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';

const PRIORITY_RANK = { High: 1, Medium: 2, Low: 3 };

function sortTasks(list) {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const rankDiff =
      (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9);
    if (rankDiff !== 0) return rankDiff;
    return b.id - a.id;
  });
}

export default function App() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [toast, setToast] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch user's tasks when authenticated
  useEffect(() => {
    if (!user || !token) {
      setTasks([]);
      return;
    }

    let cancelled = false;
    setTasksLoading(true);
    tasksApi
      .list()
      .then((data) => {
        if (!cancelled) {
          setTasks(sortTasks(data.tasks || []));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err.message || 'Failed to load tasks');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setTasksLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, token, showToast]);

  // Real-time WebSocket sync via Socket.IO
  useEffect(() => {
    if (!user || !token) {
      setSocketConnected(false);
      return undefined;
    }

    const socket = createTaskSocket(token);

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    socket.on('task:created', (created) => {
      setTasks((prev) => {
        if (prev.some((t) => t.id === created.id)) return prev;
        return sortTasks([created, ...prev]);
      });
    });

    socket.on('task:updated', (updated) => {
      setTasks((prev) =>
        sortTasks(prev.map((t) => (t.id === updated.id ? updated : t)))
      );
    });

    socket.on('task:deleted', ({ id }) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });

    socket.on('tasks:cleared', () => {
      setTasks((prev) => prev.filter((t) => !t.completed));
    });

    return () => {
      socket.disconnect();
    };
  }, [user, token]);

  async function handleCreateTask(payload) {
    const { task } = await tasksApi.create(payload);
    setTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      return sortTasks([task, ...prev]);
    });
    showToast('Task added');
  }

  async function handleToggleTask(id) {
    const { task } = await tasksApi.toggle(id);
    setTasks((prev) => sortTasks(prev.map((t) => (t.id === task.id ? task : t))));
  }

  async function handleUpdateTask(id, payload) {
    const { task } = await tasksApi.update(id, payload);
    setTasks((prev) => sortTasks(prev.map((t) => (t.id === task.id ? task : t))));
    showToast('Task updated');
  }

  async function handleDeleteTask(id) {
    await tasksApi.remove(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Task deleted');
  }

  async function handleClearCompleted() {
    const { deletedCount } = await tasksApi.clearCompleted();
    setTasks((prev) => prev.filter((t) => !t.completed));
    if (deletedCount > 0) {
      showToast(`Cleared ${deletedCount} completed task(s)`);
    }
  }

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === 'Pending' && task.completed) return false;
      if (statusFilter === 'Completed' && !task.completed) return false;
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (query) {
        const haystack = `${task.title} ${task.description || ''}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [tasks, search, statusFilter, priorityFilter, categoryFilter]);

  const completedCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="card">Loading TaskBuddy...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="app-shell">
      <Navbar user={user} socketConnected={socketConnected} onLogout={logout} />

      <main className="container main-content">
        <ProgressTracker tasks={tasks} />

        <TaskForm onCreateTask={handleCreateTask} />

        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          completedCount={completedCount}
          onClearCompleted={handleClearCompleted}
        />

        <TaskList
          tasks={filteredTasks}
          totalCount={tasks.length}
          loading={tasksLoading}
          onToggle={handleToggleTask}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
