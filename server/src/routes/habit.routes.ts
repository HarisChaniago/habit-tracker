
import { Router } from 'express';
import {
  create,
  getAll,
  update,
  remove,
  complete,
  getHistory,
  getStatistics,
  getStreak,
  getActivity,
} from '../controllers/habit.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticateToken, create);
router.get('/', authenticateToken, getAll);
router.put('/:id', authenticateToken, update);
router.delete('/:id', authenticateToken, remove);
router.post('/:id/complete', authenticateToken, complete);
router.get('/history', authenticateToken, getHistory);
router.get('/statistics', authenticateToken, getStatistics);
router.get('/streak', authenticateToken, getStreak);
router.get('/activity', authenticateToken, getActivity);

export default router;
