
import Database from 'better-sqlite3';
import path from 'node:path';

const databasePath = path.join(__dirname, '../../habit-tracker.db');

const db = new Database(databasePath);

// Mengaktifkan foreign key
db.pragma('foreign_keys = ON');

// Mengaktifkan WAL mode
db.pragma('journal_mode = WAL');

console.log('Database SQLite berhasil terhubung!');

export default db;
