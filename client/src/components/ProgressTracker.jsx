import React from 'react';

export default function ProgressTracker({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const highPriorityPending = tasks.filter(
    (t) => !t.completed && t.priority === 'High'
  ).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <section className="card" aria-label="Task progress tracker">
      <div className="progress-header">
        <div>
          <h2 className="progress-title">Progress Tracker</h2>
          <p className="progress-summary">
            {total === 0
              ? 'Add your first task below to start tracking progress.'
              : completed === total
                ? 'All tasks completed! Great job staying on top of things.'
                : `${completed} of ${total} tasks completed`}
          </p>
        </div>
        <span className="progress-percent">{percentage}%</span>
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{total}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: '#047857' }}>
            {completed}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Remaining</div>
          <div className="stat-value" style={{ color: '#4f46e5' }}>
            {pending}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">High Priority</div>
          <div className="stat-value" style={{ color: '#b91c1c' }}>
            {highPriorityPending}
          </div>
        </div>
      </div>
    </section>
  );
}
