
import db from '../config/database';

interface CreateHabitInput {
  name: string;
  description?: string;
  color?: string;
  durationMin?: number;
  xpPerCompletion?: number;
  scheduleType?: 'daily' | 'weekdays' | 'custom';
  scheduleDays?: number[] | null;
  startTime?: string | null;
}

export const createHabit = (
  userId: number,
  input: CreateHabitInput
) => {
  const {
    name,
    description,
    color = '#6366f1',
    durationMin = 30,
    xpPerCompletion = 10,
    scheduleType = 'daily',
    scheduleDays = null,
    startTime = null,
  } = input;

  const result = db.prepare(`
    INSERT INTO habits (
      user_id,
      name,
      description,
      color,
      duration_min,
      xp_per_completion,
      schedule_type,
      schedule_days,
      start_time
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    name,
    description ?? null,
    color,
    durationMin,
    xpPerCompletion,
    scheduleType,
    scheduleDays ? JSON.stringify(scheduleDays) : null,
    startTime
  );

  return {
    id: Number(result.lastInsertRowid),
    userId,
    name,
    description: description ?? null,
    color,
    durationMin,
    xpPerCompletion,
    scheduleType,
    scheduleDays,
    startTime,
  };
};


export const getHabits = (userId: number) => {
  const habits = db.prepare(`
    SELECT *
    FROM habits
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(userId) as any[];

  return habits.map((habit) => ({
    id: habit.id,
    userId: habit.user_id,
    name: habit.name,
    description: habit.description,
    color: habit.color,
    durationMin: habit.duration_min,
    xpPerCompletion: habit.xp_per_completion,
    scheduleType: habit.schedule_type,
    scheduleDays: habit.schedule_days
      ? JSON.parse(habit.schedule_days)
      : null,
    startTime: habit.start_time,
    isArchived: Boolean(habit.is_archived),
    createdAt: habit.created_at,
  }));
};



interface UpdateHabitInput {
  name?: string;
  description?: string | null;
  color?: string;
  durationMin?: number;
  xpPerCompletion?: number;
  scheduleType?: 'daily' | 'weekdays' | 'custom';
  scheduleDays?: number[] | null;
  startTime?: string | null;
}

export const updateHabit = (
  userId: number,
  habitId: number,
  input: UpdateHabitInput
) => {
  // Cari habit berdasarkan ID dan pemiliknya
  const existing = db.prepare(`
    SELECT *
    FROM habits
    WHERE id = ? AND user_id = ?
  `).get(habitId, userId) as any;

  // Jika habit tidak ditemukan atau bukan milik pengguna
  if (!existing) {
    return null;
  }

  // Gunakan data lama jika field tidak dikirim
  const name = input.name !== undefined
    ? input.name
    : existing.name;

  const description = input.description !== undefined
    ? input.description
    : existing.description;

  const color = input.color !== undefined
    ? input.color
    : existing.color;

  const durationMin = input.durationMin !== undefined
    ? input.durationMin
    : existing.duration_min;

  const xpPerCompletion = input.xpPerCompletion !== undefined
    ? input.xpPerCompletion
    : existing.xp_per_completion;

  const scheduleType = input.scheduleType !== undefined
    ? input.scheduleType
    : existing.schedule_type;

  const scheduleDays = input.scheduleDays !== undefined
    ? input.scheduleDays
    : existing.schedule_days
      ? JSON.parse(existing.schedule_days)
      : null;

  const startTime = input.startTime !== undefined
    ? input.startTime
    : existing.start_time;

  // Simpan perubahan ke database
  db.prepare(`
    UPDATE habits
    SET
      name = ?,
      description = ?,
      color = ?,
      duration_min = ?,
      xp_per_completion = ?,
      schedule_type = ?,
      schedule_days = ?,
      start_time = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
  `).run(
    name,
    description,
    color,
    durationMin,
    xpPerCompletion,
    scheduleType,
    scheduleDays !== null
      ? JSON.stringify(scheduleDays)
      : null,
    startTime,
    habitId,
    userId
  );

  return {
    id: habitId,
    userId,
    name,
    description,
    color,
    durationMin,
    xpPerCompletion,
    scheduleType,
    scheduleDays,
    startTime,
  };
};



export const deleteHabit = (
  userId: number,
  habitId: number
) => {
  // Cari dan hapus habit berdasarkan ID dan pemiliknya
  const result = db.prepare(`
    DELETE FROM habits
    WHERE id = ? AND user_id = ?
  `).run(habitId, userId);

  // Jika tidak ada data yang dihapus
  if (result.changes === 0) {
    return false;
  }

  return true;
};



export const completeHabit = (
  userId: number,
  habitId: number
) => {
  // Mengambil tanggal lokal dalam format YYYY-MM-DD
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const completedDate = `${year}-${month}-${day}`;

  // Gunakan transaction agar pencatatan dan penambahan XP
  // berhasil bersama-sama atau dibatalkan bersama-sama.
  const transaction = db.transaction(() => {
    const habit = db.prepare(`
      SELECT id, name, xp_per_completion, is_archived
      FROM habits
      WHERE id = ? AND user_id = ?
    `).get(habitId, userId) as any;

    if (!habit) {
      return { status: 'not_found' as const };
    }

    if (habit.is_archived) {
      return { status: 'archived' as const };
    }

    const existingLog = db.prepare(`
      SELECT id
      FROM habit_logs
      WHERE habit_id = ? AND completed_date = ?
    `).get(habitId, completedDate);

    if (existingLog) {
      return { status: 'already_completed' as const };
    }

    const xpEarned = habit.xp_per_completion;

    const log = db.prepare(`
      INSERT INTO habit_logs (
        habit_id,
        user_id,
        completed_date,
        xp_earned
      )
      VALUES (?, ?, ?, ?)
    `).run(
      habitId,
      userId,
      completedDate,
      xpEarned
    );

// Menambahkan XP dan mengambil total XP terbaru
const updatedUser = db.prepare(`
  UPDATE users
  SET total_xp = total_xp + ?,
      updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
  RETURNING total_xp
`).get(xpEarned, userId) as { total_xp: number };

// Menghitung level berdasarkan total XP
const newLevel = Math.floor(updatedUser.total_xp / 100) + 1;

// Memperbarui level pengguna
db.prepare(`
  UPDATE users
  SET level = ?
  WHERE id = ?
`).run(newLevel, userId);

    return {
      status: 'completed' as const,
      logId: Number(log.lastInsertRowid),
      habitId,
      habitName: habit.name,
      completedDate,
      xpEarned,
    };
  });

  return transaction();
};


export const getHabitHistory = (userId: number) => {
  const history = db.prepare(`
    SELECT
      habit_logs.id,
      habit_logs.habit_id,
      habits.name AS habit_name,
      habits.color AS habit_color,
      habit_logs.completed_date,
      habit_logs.completed_at,
      habit_logs.xp_earned,
      habit_logs.notes
    FROM habit_logs
    INNER JOIN habits
      ON habit_logs.habit_id = habits.id
    WHERE habit_logs.user_id = ?
    ORDER BY
      habit_logs.completed_date DESC,
      habit_logs.completed_at DESC
  `).all(userId);

  return history;
};


export const getHabitStatistics = (userId: number) => {
  // Mengambil tanggal hari ini
  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  // Menghitung awal minggu (Senin)
  const weekStartDate = new Date(now);
  const day = weekStartDate.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  weekStartDate.setDate(weekStartDate.getDate() + diff);

  const weekStart = [
    weekStartDate.getFullYear(),
    String(weekStartDate.getMonth() + 1).padStart(2, '0'),
    String(weekStartDate.getDate()).padStart(2, '0'),
  ].join('-');

  // Mengambil jumlah habit aktif
  const totalHabits = db.prepare(`
    SELECT COUNT(*) AS total
    FROM habits
    WHERE user_id = ? AND is_archived = 0
  `).get(userId) as { total: number };

  // Menghitung penyelesaian hari ini
  const completedToday = db.prepare(`
    SELECT COUNT(*) AS total
    FROM habit_logs
    WHERE user_id = ? AND completed_date = ?
  `).get(userId, today) as { total: number };

  // Menghitung penyelesaian minggu ini
  const completedThisWeek = db.prepare(`
    SELECT COUNT(*) AS total
    FROM habit_logs
    WHERE user_id = ?
      AND completed_date >= ?
      AND completed_date <= ?
  `).get(userId, weekStart, today) as { total: number };

  // Mengambil total XP pengguna
  const user = db.prepare(`
    SELECT total_xp, level
    FROM users
    WHERE id = ?
  `).get(userId) as {
    total_xp: number;
    level: number;
  } | undefined;

  // Menghitung completion rate
  const completionRate = totalHabits.total > 0
    ? Math.round(
        (completedToday.total / totalHabits.total) * 100
      )
    : 0;

  return {
    totalHabits: totalHabits.total,
    completedToday: completedToday.total,
    completedThisWeek: completedThisWeek.total,
    totalXp: user?.total_xp ?? 0,
    level: user?.level ?? 1,
    completionRate,
  };
};


export const getHabitStreak = (userId: number) => {
  // Mengambil semua tanggal aktivitas pengguna
  const activity = db.prepare(`
    SELECT DISTINCT completed_date
    FROM habit_logs
    WHERE user_id = ?
    ORDER BY completed_date DESC
  `).all(userId) as { completed_date: string }[];

  // Jika belum ada aktivitas
  if (activity.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDate: null,
    };
  }

  // Mengubah tanggal menjadi angka agar mudah dihitung
  const dates = activity.map((item) => {
    const [year, month, day] = item.completed_date
      .split('-')
      .map(Number);

    return Date.UTC(year, month - 1, day);
  });

  const oneDay = 24 * 60 * 60 * 1000;

  // Mengambil tanggal hari ini
  const now = new Date();

  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  // Menghitung longest streak
  let longestStreak = 1;
  let streak = 1;

  for (let i = 0; i < dates.length - 1; i++) {
    if (dates[i] - dates[i + 1] === oneDay) {
      streak++;
    } else {
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, streak);

  // Menghitung current streak
  let currentStreak = 0;

  const lastDate = dates[0];

  if (today - lastDate <= oneDay && today >= lastDate) {
    currentStreak = 1;

    for (let i = 0; i < dates.length - 1; i++) {
      if (dates[i] - dates[i + 1] === oneDay) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    lastCompletedDate: activity[0].completed_date,
  };
};


export const getHabitActivity = (userId: number, year: number) => {
  const activity = db.prepare(`
    SELECT
      completed_date,
      COUNT(*) AS completed_count,
      SUM(xp_earned) AS total_xp
    FROM habit_logs
    WHERE user_id = ?
      AND strftime('%Y', completed_date) = ?
    GROUP BY completed_date
    ORDER BY completed_date ASC
  `).all(userId, String(year)) as {
    completed_date: string;
    completed_count: number;
    total_xp: number;
  }[];

  return activity.map((item) => ({
    date: item.completed_date,
    completedCount: item.completed_count,
    totalXp: item.total_xp,
  }));
};