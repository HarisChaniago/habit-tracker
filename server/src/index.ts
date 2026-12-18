
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/health.routes';
import db from './config/database';
import './config/schema';
import authRoutes from './routes/auth.routes';
import habitRoutes from './routes/habit.routes';

dotenv.config();

const app = express();
console.log('Database siap digunakan:', !!db);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Habit Tracker API is running!',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);

// Menjalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
