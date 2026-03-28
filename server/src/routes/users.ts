import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /users
router.get('/', (_req: Request, res: Response) => {
  const users = db.prepare('SELECT * FROM users ORDER BY name ASC').all();
  res.json({ data: users, error: null });
});

// POST /users
router.post('/', (req: Request, res: Response) => {
  const { name, email } = req.body as { name?: string; email?: string };

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ data: null, error: 'Name is required' });
  }
  if (!email || typeof email !== 'string' || email.trim() === '') {
    return res.status(400).json({ data: null, error: 'Email is required' });
  }

  const result = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run(name.trim(), email.trim());
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ data: user, error: null });
});

export default router;
