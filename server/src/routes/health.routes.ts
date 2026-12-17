import { Router } from 'express';
import db from '../config/database';

const router = Router();

router.get('/', (req, res) => {
  const tables = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    AND name NOT LIKE 'sqlite_%'
  `).all();

  res.json({
    status: 'OK',
    message: 'Habit Tracker API is healthy!',
    database: 'Connected',
    tables,
  });
});

export default router;