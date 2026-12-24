
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  createHabit,
  getHabits,
  updateHabit,
  deleteHabit,
  completeHabit,
  getHabitHistory,
  getHabitStatistics,
  getHabitStreak,
  getHabitActivity,
} from '../services/habit.service';

export const create = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const {
      name,
      description,
      color,
      durationMin,
      xpPerCompletion,
      scheduleType,
      scheduleDays,
      startTime,
    } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        message: 'Nama habit wajib diisi.',
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        message: 'Nama habit maksimal 100 karakter.',
      });
    }

    const habit = createHabit(userId, {
      name: name.trim(),
      description,
      color,
      durationMin,
      xpPerCompletion,
      scheduleType,
      scheduleDays,
      startTime,
    });

    return res.status(201).json({
      message: 'Habit berhasil dibuat.',
      habit,
    });
  } catch (error) {
    console.error('Create habit error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat membuat habit.',
    });
  }
};



export const getAll = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const habits = getHabits(userId);

    return res.status(200).json({
      message: 'Daftar habit berhasil diambil.',
      total: habits.length,
      habits,
    });
  } catch (error) {
    console.error('Get habits error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil daftar habit.',
    });
  }
};



export const update = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const habitId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).json({
        message: 'ID habit tidak valid.',
      });
    }

    const {
      name,
      description,
      color,
      durationMin,
      xpPerCompletion,
      scheduleType,
      scheduleDays,
      startTime,
    } = req.body;

    if (
      name !== undefined &&
      (typeof name !== 'string' || !name.trim())
    ) {
      return res.status(400).json({
        message: 'Nama habit tidak boleh kosong.',
      });
    }

    if (name !== undefined && name.trim().length > 100) {
      return res.status(400).json({
        message: 'Nama habit maksimal 100 karakter.',
      });
    }

    const habit = updateHabit(userId, habitId, {
      name: name !== undefined ? name.trim() : undefined,
      description,
      color,
      durationMin,
      xpPerCompletion,
      scheduleType,
      scheduleDays,
      startTime,
    });

    if (!habit) {
      return res.status(404).json({
        message: 'Habit tidak ditemukan.',
      });
    }

    return res.status(200).json({
      message: 'Habit berhasil diperbarui.',
      habit,
    });
  } catch (error) {
    console.error('Update habit error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat memperbarui habit.',
    });
  }
};



export const remove = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const habitId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).json({
        message: 'ID habit tidak valid.',
      });
    }

    const deleted = deleteHabit(userId, habitId);

    if (!deleted) {
      return res.status(404).json({
        message: 'Habit tidak ditemukan.',
      });
    }

    return res.status(200).json({
      message: 'Habit berhasil dihapus.',
    });
  } catch (error) {
    console.error('Delete habit error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat menghapus habit.',
    });
  }
};



export const complete = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const habitId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    if (!Number.isInteger(habitId) || habitId <= 0) {
      return res.status(400).json({
        message: 'ID habit tidak valid.',
      });
    }

    const result = completeHabit(userId, habitId);

    if (result.status === 'not_found') {
      return res.status(404).json({
        message: 'Habit tidak ditemukan.',
      });
    }

    if (result.status === 'archived') {
      return res.status(400).json({
        message: 'Habit yang sudah diarsipkan tidak dapat diselesaikan.',
      });
    }

    if (result.status === 'already_completed') {
      return res.status(409).json({
        message: 'Habit sudah diselesaikan hari ini.',
      });
    }

    return res.status(201).json({
      message: 'Habit berhasil diselesaikan!',
      completion: result,
    });
  } catch (error) {
    console.error('Complete habit error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat menyelesaikan habit.',
    });
  }
};


export const getHistory = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const history = getHabitHistory(userId);

    return res.status(200).json({
      message: 'Riwayat habit berhasil diambil.',
      total: history.length,
      history,
    });
  } catch (error) {
    console.error('Get habit history error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil riwayat habit.',
    });
  }
};


export const getStatistics = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const statistics = getHabitStatistics(userId);

    return res.status(200).json({
      message: 'Statistik habit berhasil diambil.',
      statistics,
    });
  } catch (error) {
    console.error('Get habit statistics error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil statistik habit.',
    });
  }
};


export const getStreak = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const streak = getHabitStreak(userId);

    return res.status(200).json({
      message: 'Data streak berhasil diambil.',
      streak,
    });
  } catch (error) {
    console.error('Get habit streak error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data streak.',
    });
  }
};


export const getActivity = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Akses ditolak. Silakan login terlebih dahulu.',
      });
    }

    const currentYear = new Date().getFullYear();
    const requestedYear = Number(req.query.year ?? currentYear);

    if (
      !Number.isInteger(requestedYear) ||
      requestedYear < 2000 ||
      requestedYear > 2100
    ) {
      return res.status(400).json({
        message: 'Parameter tahun tidak valid.',
      });
    }

    const activity = getHabitActivity(userId, requestedYear);

    return res.status(200).json({
      message: 'Aktivitas harian berhasil diambil.',
      year: requestedYear,
      totalActiveDays: activity.length,
      activity,
    });
  } catch (error) {
    console.error('Get habit activity error:', error);

    return res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil aktivitas harian.',
    });
  }
};