
import { Request, Response } from 'express';
import { registerUser } from '../services/auth.service';
import { loginUser } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth.middleware';
import db from '../config/database';

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    // Validasi input
    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Username, email, dan password wajib diisi',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password minimal 8 karakter',
      });
    }

    const user = await registerUser({
      username,
      email,
      password,
    });

    return res.status(201).json({
      message: 'Registrasi berhasil',
      user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Terjadi kesalahan server';

    return res.status(400).json({
      message,
    });
  }
};


export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: 'Username/email dan password wajib diisi',
      });
    }

    const result = await loginUser(identifier, password);

    return res.status(200).json({
      message: 'Login berhasil',
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Terjadi kesalahan server';

    return res.status(401).json({
      message,
    });
  }
};


export const getProfile = (req: AuthRequest, res: Response) => {
  try {
    const user = db.prepare(`
      SELECT id, username, email, total_xp, level, created_at
      FROM users
      WHERE id = ?
    `).get(req.user?.id);

    if (!user) {
      return res.status(404).json({
        message: 'Pengguna tidak ditemukan',
      });
    }

    return res.status(200).json({
      message: 'Profil berhasil diambil',
      user,
    });
  } catch {
    return res.status(500).json({
      message: 'Terjadi kesalahan server',
    });
  }
};
