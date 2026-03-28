import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /labels
router.get('/', (_req: Request, res: Response) => {
  const labels = db.prepare('SELECT * FROM labels ORDER BY name ASC').all();
  res.json({ data: labels, error: null });
});

// POST /labels
router.post('/', (req: Request, res: Response) => {
  const { name, color } = req.body as { name?: string; color?: string };

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ data: null, error: 'Name is required' });
  }
  if (!color || typeof color !== 'string' || color.trim() === '') {
    return res.status(400).json({ data: null, error: 'Color is required' });
  }

  const result = db.prepare('INSERT INTO labels (name, color) VALUES (?, ?)').run(name.trim(), color.trim());
  const label = db.prepare('SELECT * FROM labels WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ data: label, error: null });
});

// DELETE /labels/:id
router.delete('/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT id FROM labels WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ data: null, error: 'Label not found' });
  }

  db.prepare('DELETE FROM task_labels WHERE label_id = ?').run(id);
  db.prepare('DELETE FROM labels WHERE id = ?').run(id);
  return res.status(204).send();
});

export default router;
