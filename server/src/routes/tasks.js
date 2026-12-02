import express from 'express';
import { db, formatTask } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { emitTaskEvent } from '../socket/io.js';

const router = express.Router();

const VALID_PRIORITIES = new Set(['Low', 'Medium', 'High']);
const VALID_CATEGORIES = new Set(['General', 'Work', 'Personal', 'Study', 'Health']);

router.use(requireAuth);

/**
 * Look up a task by ID and enforce ownership authorization.
 * Returns { task, errorStatus, errorMessage }.
 */
function findAuthorizedTask(taskId, userId) {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  if (!row) {
    return { errorStatus: 404, errorMessage: 'Task not found.' };
  }
  if (row.user_id !== userId) {
    return { errorStatus: 403, errorMessage: 'You are not authorized to access this task.' };
  }
  return { task: row };
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM tasks
       WHERE user_id = ?
       ORDER BY completed ASC,
         CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END,
         id DESC`
    )
    .all(req.user.id);

  return res.json({ tasks: rows.map(formatTask) });
});

router.post('/', (req, res) => {
  const title = String(req.body?.title || '').trim();
  const description = String(req.body?.description || '').trim();
  const priority = VALID_PRIORITIES.has(req.body?.priority)
    ? req.body.priority
    : 'Medium';
  const category = VALID_CATEGORIES.has(req.body?.category)
    ? req.body.category
    : 'General';
  const dueDate = req.body?.dueDate ? String(req.body.dueDate).trim() : null;

  if (!title) {
    return res.status(400).json({ error: 'Task title is required.' });
  }
  if (title.length > 160) {
    return res.status(400).json({ error: 'Task title must be 160 characters or less.' });
  }

  const result = db
    .prepare(
      `INSERT INTO tasks (user_id, title, description, priority, category, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, title, description, priority, category, dueDate || null);

  const createdRow = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(Number(result.lastInsertRowid));
  const task = formatTask(createdRow);

  emitTaskEvent(req.user.id, 'task:created', task);
  return res.status(201).json({ task });
});

router.delete('/completed', (req, res) => {
  const result = db
    .prepare('DELETE FROM tasks WHERE user_id = ? AND completed = 1')
    .run(req.user.id);

  const deletedCount = Number(result.changes || 0);
  if (deletedCount > 0) {
    emitTaskEvent(req.user.id, 'tasks:cleared', { deletedCount });
  }

  return res.json({ deletedCount });
});

router.put('/:id', (req, res) => {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const authCheck = findAuthorizedTask(taskId, req.user.id);
  if (authCheck.errorStatus) {
    return res.status(authCheck.errorStatus).json({ error: authCheck.errorMessage });
  }

  const existing = authCheck.task;
  const title =
    req.body?.title !== undefined ? String(req.body.title).trim() : existing.title;
  const description =
    req.body?.description !== undefined
      ? String(req.body.description).trim()
      : existing.description;
  const priority =
    req.body?.priority !== undefined && VALID_PRIORITIES.has(req.body.priority)
      ? req.body.priority
      : existing.priority;
  const category =
    req.body?.category !== undefined && VALID_CATEGORIES.has(req.body.category)
      ? req.body.category
      : existing.category;
  const completed =
    req.body?.completed !== undefined
      ? req.body.completed
        ? 1
        : 0
      : existing.completed;
  const dueDate =
    req.body?.dueDate !== undefined
      ? String(req.body.dueDate || '').trim() || null
      : existing.due_date;

  if (!title) {
    return res.status(400).json({ error: 'Task title cannot be empty.' });
  }

  db.prepare(
    `UPDATE tasks
     SET title = ?, description = ?, priority = ?, category = ?, completed = ?, due_date = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(title, description, priority, category, completed, dueDate, taskId, req.user.id);

  const updatedRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  const task = formatTask(updatedRow);

  emitTaskEvent(req.user.id, 'task:updated', task);
  return res.json({ task });
});

router.patch('/:id/toggle', (req, res) => {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const authCheck = findAuthorizedTask(taskId, req.user.id);
  if (authCheck.errorStatus) {
    return res.status(authCheck.errorStatus).json({ error: authCheck.errorMessage });
  }

  const nextCompleted = authCheck.task.completed ? 0 : 1;
  db.prepare(
    `UPDATE tasks
     SET completed = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(nextCompleted, taskId, req.user.id);

  const updatedRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  const task = formatTask(updatedRow);

  emitTaskEvent(req.user.id, 'task:updated', task);
  return res.json({ task });
});

router.delete('/:id', (req, res) => {
  const taskId = Number(req.params.id);
  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ error: 'Invalid task ID.' });
  }

  const authCheck = findAuthorizedTask(taskId, req.user.id);
  if (authCheck.errorStatus) {
    return res.status(authCheck.errorStatus).json({ error: authCheck.errorMessage });
  }

  db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(taskId, req.user.id);
  emitTaskEvent(req.user.id, 'task:deleted', { id: taskId });
  return res.json({ deletedId: taskId });
});

export default router;
