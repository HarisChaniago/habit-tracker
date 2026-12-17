
import db from '../config/database';
import bcrypt from 'bcryptjs';

interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export const registerUser = async (input: RegisterInput) => {
  const { username, email, password } = input;

  // Periksa apakah username atau email sudah digunakan
  const existingUser = db.prepare(`
    SELECT id FROM users
    WHERE username = ? OR email = ?
  `).get(username, email);

  if (existingUser) {
    throw new Error('Username atau email sudah digunakan');
  }

  // Enkripsi password sebelum disimpan
  const hashedPassword = await bcrypt.hash(password, 10);

  // Simpan pengguna ke database
  const result = db.prepare(`
    INSERT INTO users (username, email, password)
    VALUES (?, ?, ?)
  `).run(username, email, hashedPassword);

  return {
    id: result.lastInsertRowid,
    username,
    email,
  };
};


import jwt from 'jsonwebtoken';

export const loginUser = async (
  identifier: string,
  password: string
) => {
  // Cari pengguna berdasarkan username atau email
  const user = db.prepare(`
    SELECT * FROM users
    WHERE username = ? OR email = ?
  `).get(identifier, identifier) as
    | {
        id: number;
        username: string;
        email: string;
        password: string;
      }
    | undefined;

  if (!user) {
    throw new Error('Username/email atau password salah');
  }

  // Periksa password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error('Username/email atau password salah');
  }

  // Buat JWT token
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET belum dikonfigurasi');
  }

  const token = jwt.sign(
    { id: user.id },
    secret,
    { expiresIn: '7d' }
  );

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    token,
  };
};
