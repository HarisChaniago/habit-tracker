
import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Habit Tracker API is healthy!',
  });
});

export default router;
