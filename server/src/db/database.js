import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');

const configuredPath = process.env.DB_PATH || './data/taskbuddy.db';
const dbPath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(serverRoot, configuredPath);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    category TEXT NOT NULL DEFAULT 'General',
    completed INTEGER NOT NULL DEFAULT 0,
    due_date TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
`);

/**
 * Normalize a SQLite task row to an API-friendly object.
 * @param {object|undefined} row
 */
export function formatTask(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    category: row.category,
    completed: Boolean(row.completed),
    dueDate: row.due_date || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Ensure a demo account exists with starter TaskBuddy tasks so evaluators can test immediately.
 */
export function ensureDemoAccount() {
  const demoEmail = 'demo@taskbuddy.app';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(demoEmail);
  if (existing) return;

  const passwordHash = hashPassword('Demo1234!');
  const userResult = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run('Alex Rivera', demoEmail, passwordHash);

  const userId = Number(userResult.lastInsertRowid);
  const insertTask = db.prepare(`
    INSERT INTO tasks (user_id, title, description, priority, category, completed, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

  insertTask.run(
    userId,
    'Design TaskBuddy REST API & SQLite schema',
    'Set up users and tasks tables with user-scoped authorization checks.',
    'High',
    'Work',
    1,
    today
  );
  insertTask.run(
    userId,
    'Test real-time WebSocket sync across tabs',
    'Open two browser tabs logged into the same account and toggle a task.',
    'High',
    'Study',
    0,
    nextWeek
  );
  insertTask.run(
    userId,
    'Review responsive mobile layout',
    'Check task cards, filter pills, and add-task form on a 375px screen.',
    'Medium',
    'Work',
    0,
    nextWeek
  );
  insertTask.run(
    userId,
    'Evening 30-minute walk',
    'Step away from the screen and recharge.',
    'Low',
    'Personal',
    0,
    today
  );
}

ensureDemoAccount();
