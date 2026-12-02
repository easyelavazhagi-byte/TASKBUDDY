import React, { useState } from 'react';
import { Calendar, Check, Edit2, RotateCcw, Save, Trash2, X } from 'lucide-react';

const PRIORITIES = ['High', 'Medium', 'Low'];
const CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Health'];

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [category, setCategory] = useState(task.category);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = Boolean(task.dueDate && !task.completed && task.dueDate < today);

  function startEdit() {
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setCategory(task.category);
    setDueDate(task.dueDate || '');
    setEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onUpdate(task.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        dueDate: dueDate || null,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <article className="task-card">
        <form className="edit-form" onSubmit={handleSave}>
          <input
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={160}
            required
            aria-label="Edit task title"
          />
          <input
            type="text"
            className="input"
            placeholder="Notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-label="Edit task notes"
          />
          <div className="edit-row">
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Edit priority"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Edit category"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Edit due date"
            />
          </div>
          <div className="edit-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              <X size={14} />
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Save size={14} />
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-card ${task.completed ? 'completed' : ''}`}>
      <div className="task-left">
        <button
          type="button"
          className={`check-btn ${task.completed ? 'checked' : ''}`}
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? 'Mark as pending' : 'Mark as complete'}
        >
          {task.completed && <Check size={14} strokeWidth={3} />}
        </button>

        <div className="task-body">
          <h3 className="task-title">{task.title}</h3>
          {task.description && <p className="task-desc">{task.description}</p>}

          <div className="task-badges">
            <span className={`badge badge-${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
            <span className="badge badge-category">{task.category}</span>
            {task.dueDate && (
              <span className={`badge badge-date ${isOverdue ? 'overdue' : ''}`}>
                <Calendar size={12} />
                {isOverdue ? `Overdue (${task.dueDate})` : task.dueDate}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onToggle(task.id)}
          title={task.completed ? 'Undo completion' : 'Complete task'}
        >
          {task.completed ? <RotateCcw size={13} /> : <Check size={13} />}
          {task.completed ? 'Undo' : 'Complete'}
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={startEdit}
          aria-label="Edit task"
          title="Edit task"
        >
          <Edit2 size={14} />
        </button>

        <button
          type="button"
          className="btn btn-danger-soft btn-sm"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
          title="Delete task"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </article>
  );
}
