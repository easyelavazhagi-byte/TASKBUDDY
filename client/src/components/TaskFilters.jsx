import React from 'react';
import { Search, Trash2 } from 'lucide-react';

export default function TaskFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  completedCount,
  onClearCompleted,
}) {
  return (
    <section className="card filters-bar" aria-label="Filter tasks">
      <div className="filters-top">
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="input search-input"
            placeholder="Search tasks by title or notes..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search tasks"
          />
        </div>

        <select
          className="select"
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          className="select"
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          <option value="General">General</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Study">Study</option>
          <option value="Health">Health</option>
        </select>
      </div>

      <div className="status-tabs">
        <div className="tab-group" role="tablist" aria-label="Status filter">
          {['All', 'Pending', 'Completed'].map((status) => (
            <button
              key={status}
              type="button"
              className={`tab-btn ${statusFilter === status ? 'active' : ''}`}
              onClick={() => onStatusFilterChange(status)}
            >
              {status}
            </button>
          ))}
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={onClearCompleted}
          >
            <Trash2 size={14} />
            Clear Completed ({completedCount})
          </button>
        )}
      </div>
    </section>
  );
}
