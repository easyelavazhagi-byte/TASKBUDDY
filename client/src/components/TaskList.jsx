import React from 'react';
import { ClipboardList } from 'lucide-react';
import TaskItem from './TaskItem.jsx';

export default function TaskList({
  tasks,
  totalCount,
  loading,
  onToggle,
  onUpdate,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="card empty-state">
        <p>Loading your tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        <ClipboardList size={36} strokeWidth={1.6} />
        <h3>{totalCount === 0 ? 'No tasks yet' : 'No matching tasks'}</h3>
        <p>
          {totalCount === 0
            ? 'Add a task above to get started with TaskBuddy.'
            : 'Try adjusting your search or filter criteria.'}
        </p>
      </div>
    );
  }

  return (
    <section className="task-list" aria-label="Task list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
