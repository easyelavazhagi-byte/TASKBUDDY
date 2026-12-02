import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';

const PRIORITIES = ['High', 'Medium', 'Low'];
const CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Health'];

export default function TaskForm({ onCreateTask }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showExtras, setShowExtras] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onCreateTask({
        title: trimmed,
        description: description.trim(),
        priority,
        category,
        dueDate: dueDate || null,
      });
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('Medium');
      setCategory('General');
    } catch (err) {
      setError(err.message || 'Could not create task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" aria-label="Create new task">
      <form className="task-form" onSubmit={handleSubmit}>
        {error && <div className="error-banner">{error}</div>}

        <div className="task-form-main">
          <input
            type="text"
            className="input task-title-input"
            placeholder="Enter a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={160}
            aria-label="Task title"
          />

          <select
            className="select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Task priority"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>

          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Task category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="btn btn-primary task-submit-btn"
            disabled={submitting}
          >
            <Plus size={16} />
            {submitting ? 'Adding...' : 'Add Task'}
          </button>
        </div>

        <button
          type="button"
          className="btn btn-ghost extras-toggle"
          onClick={() => setShowExtras((prev) => !prev)}
        >
          {showExtras ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {showExtras ? 'Hide notes & due date' : 'Add notes & due date (optional)'}
        </button>

        {showExtras && (
          <div className="task-form-extras">
            <input
              type="text"
              className="input"
              placeholder="Notes or details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-label="Task notes"
            />
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
            />
          </div>
        )}
      </form>
    </section>
  );
}
