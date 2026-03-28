import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

interface TaskRow {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assignee_id: number | null;
  created_at: string;
  updated_at: string;
}

interface LabelRow {
  id: number;
  name: string;
  color: string;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
}

function getTaskWithDetails(id: number) {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow | undefined;
  if (!task) return null;

  const labels = db
    .prepare(
      'SELECT l.id, l.name, l.color FROM labels l JOIN task_labels tl ON l.id = tl.label_id WHERE tl.task_id = ?'
    )
    .all(id) as LabelRow[];

  const assignee = task.assignee_id
    ? (db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(task.assignee_id) as UserRow | undefined)
    : null;

  return { ...task, labels, assignee: assignee ?? null };
}

// GET /tasks
router.get('/', (req: Request, res: Response) => {
  const { status, priority, label_id } = req.query;

  let sql = 'SELECT DISTINCT t.id FROM tasks t';
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (label_id) {
    sql += ' JOIN task_labels tl ON t.id = tl.task_id';
    conditions.push('tl.label_id = ?');
    params.push(label_id);
  }

  if (status) {
    conditions.push('t.status = ?');
    params.push(status);
  }

  if (priority) {
    conditions.push('t.priority = ?');
    params.push(priority);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY t.created_at DESC';

  const rows = db.prepare(sql).all(...params) as { id: number }[];
  const tasks = rows.map((r) => getTaskWithDetails(r.id)).filter(Boolean);

  res.json({ data: tasks, error: null });
});

// POST /tasks
router.post('/', (req: Request, res: Response) => {
  const { title, description, status, priority, assignee_id, label_ids } = req.body as {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    assignee_id?: number | null;
    label_ids?: number[];
  };

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ data: null, error: 'Title is required' });
  }

  const stmt = db.prepare(`
    INSERT INTO tasks (title, description, status, priority, assignee_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    title.trim(),
    description ?? null,
    status ?? 'todo',
    priority ?? 'medium',
    assignee_id ?? null
  );

  const newId = result.lastInsertRowid as number;

  if (label_ids && label_ids.length > 0) {
    const insertLabel = db.prepare('INSERT OR IGNORE INTO task_labels (task_id, label_id) VALUES (?, ?)');
    for (const lid of label_ids) {
      insertLabel.run(newId, lid);
    }
  }

  const task = getTaskWithDetails(newId);
  return res.status(201).json({ data: task, error: null });
});

// PATCH /tasks/:id
router.patch('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ data: null, error: 'Task not found' });
  }

  const { title, description, status, priority, assignee_id, label_ids } = req.body as {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    assignee_id?: number | null;
    label_ids?: number[];
  };

  const fields: string[] = [];
  const params: unknown[] = [];

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ data: null, error: 'Title cannot be empty' });
    }
    fields.push('title = ?');
    params.push(title.trim());
  }
  if (description !== undefined) { fields.push('description = ?'); params.push(description); }
  if (status !== undefined) { fields.push('status = ?'); params.push(status); }
  if (priority !== undefined) { fields.push('priority = ?'); params.push(priority); }
  if (assignee_id !== undefined) { fields.push('assignee_id = ?'); params.push(assignee_id); }

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    db.prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`).run(...params, id);
  }

  if (label_ids !== undefined) {
    db.prepare('DELETE FROM task_labels WHERE task_id = ?').run(id);
    const insertLabel = db.prepare('INSERT OR IGNORE INTO task_labels (task_id, label_id) VALUES (?, ?)');
    for (const lid of label_ids) {
      insertLabel.run(id, lid);
    }
  }

  const task = getTaskWithDetails(id);
  return res.json({ data: task, error: null });
});

// DELETE /tasks/:id
router.delete('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ data: null, error: 'Task not found' });
  }

  // task_labels rows deleted via ON DELETE CASCADE
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return res.status(204).send();
});

export default router;
