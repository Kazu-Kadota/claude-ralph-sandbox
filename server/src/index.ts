import express, { Request, Response } from 'express';
import tasksRouter from './routes/tasks';
import labelsRouter from './routes/labels';
import usersRouter from './routes/users';

const app = express();
const PORT = 3001;

app.use(express.json());

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/tasks', tasksRouter);
app.use('/labels', labelsRouter);
app.use('/users', usersRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
