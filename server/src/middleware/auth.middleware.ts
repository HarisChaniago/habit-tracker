
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  id: number;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
  };
}

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  const token = authHeader?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Akses ditolak. Token tidak ditemukan.',
    });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      message: 'JWT_SECRET belum dikonfigurasi.',
    });
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;

    req.user = {
      id: decoded.id,
    };

    next();
  } catch {
    return res.status(403).json({
      message: 'Token tidak valid atau sudah kedaluwarsa.',
    });
  }
};
