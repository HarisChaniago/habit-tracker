
import db from './database';

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    total_xp INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('Tabel users berhasil dibuat!');


db.exec(`
  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT NOT NULL DEFAULT '#6366f1',
    duration_min INTEGER NOT NULL DEFAULT 30,
    xp_per_completion INTEGER NOT NULL DEFAULT 10,
    schedule_type TEXT NOT NULL DEFAULT 'daily'
      CHECK (schedule_type IN ('daily', 'weekdays', 'custom')),
    schedule_days TEXT,
    start_time TEXT,
    is_archived INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
      ON DELETE CASCADE
  );
`);

console.log('Tabel habits berhasil dibuat!');


db.exec(`
  CREATE TABLE IF NOT EXISTS habit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    completed_date TEXT NOT NULL,
    completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    notes TEXT,

    FOREIGN KEY (habit_id) REFERENCES habits(id)
      ON DELETE CASCADE,

    FOREIGN KEY (user_id) REFERENCES users(id)
      ON DELETE CASCADE,

    UNIQUE (habit_id, completed_date)
  );
`);

console.log('Tabel habit_logs berhasil dibuat!');
