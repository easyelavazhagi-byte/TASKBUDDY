import React from 'react';
import { CheckSquare, LogOut, Wifi, WifiOff } from 'lucide-react';

export default function Navbar({ user, socketConnected, onLogout }) {
  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <div className="brand-icon">
            <CheckSquare size={22} />
          </div>
          <div>
            <h1 className="brand-title">TaskBuddy</h1>
            <p className="brand-subtitle">Your friendly real-time task manager</p>
          </div>
        </div>

        <div className="nav-right">
          <span
            className={`sync-badge ${socketConnected ? 'connected' : 'disconnected'}`}
            title={
              socketConnected
                ? 'Connected via WebSocket for real-time updates'
                : 'Reconnecting to live sync...'
            }
          >
            <span className="sync-dot" />
            {socketConnected ? <Wifi size={13} /> : <WifiOff size={13} />}
            {socketConnected ? 'Live Sync' : 'Offline'}
          </span>

          <div className="user-pill">
            <span className="user-avatar">{initial}</span>
            <span>{user?.name}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onLogout}
            title="Sign out"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
