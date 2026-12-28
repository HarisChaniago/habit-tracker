"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


const habits = [
  {
    id: 1,
    name: "Belajar Programming",
    description: "Mengembangkan kemampuan coding",
    time: "19:00",
    duration: "60 menit",
    xp: 20,
    color: "bg-violet-500",
  },
  {
    id: 2,
    name: "Membaca Buku",
    description: "Meningkatkan wawasan dan pengetahuan",
    time: "06:00",
    duration: "20 menit",
    xp: 10,
    color: "bg-emerald-500",
  },
  {
    id: 3,
    name: "Belajar Bahasa Inggris",
    description: "Latihan vocabulary dan listening",
    time: "06:30",
    duration: "15 menit",
    xp: 15,
    color: "bg-amber-500",
  },
];

const activity = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  level: [0, 1, 2, 3, 4][(i * 7 + 3) % 5],
}));


function getDayOfWeek(year: number, month: number, day: number) {
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];

  const adjustedYear = month < 3 ? year - 1 : year;

  return (
    adjustedYear +
    Math.floor(adjustedYear / 4) -
    Math.floor(adjustedYear / 100) +
    Math.floor(adjustedYear / 400) +
    offsets[month - 1] +
    day
  ) % 7;
}


export default function Home() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [hoveredActivity, setHoveredActivity] = useState<{
    activity: Activity;
    top: number;
    left: number;
    placement: "top" | "bottom";
  } | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<number | null>(null);
  const [habitHistory, setHabitHistory] = useState<HabitHistory[]>([]);


  const [currentYear, setCurrentYear] = useState<number | null>(null);

  const activityMap = new Map(
    activity.map((day) => [day.date, day])
  );

  const isLeapYear =
    currentYear !== null &&
    (currentYear % 400 === 0 ||
      (currentYear % 4 === 0 && currentYear % 100 !== 0));

  const monthLengths = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  const daysInYear =
    currentYear === null
      ? 0
      : monthLengths.reduce((total, days) => total + days, 0);

  const yearlyActivity = Array.from(
    { length: daysInYear },
    (_, index) => {
      let remainingDays = index;
      let month = 0;

      while (remainingDays >= monthLengths[month]) {
        remainingDays -= monthLengths[month];
        month++;
      }

      const dateString = [
        currentYear,
        String(month + 1).padStart(2, "0"),
        String(remainingDays + 1).padStart(2, "0"),
      ].join("-");

      return activityMap.get(dateString) ?? {
        date: dateString,
        completedCount: 0,
        totalXp: 0,
      };
    }
  );


  const calendarWeeks: (Activity | null)[][] = [];

  if (currentYear !== null && yearlyActivity.length > 0) {
    let week: (Activity | null)[] = Array(7).fill(null);

    yearlyActivity.forEach((day, index) => {
      const dateParts = day.date.split("-").map(Number);

      const dayOfWeek = getDayOfWeek(
        dateParts[0],
        dateParts[1],
        dateParts[2]
      );

      week[dayOfWeek] = day;

      if (dayOfWeek === 6 || index === yearlyActivity.length - 1) {
        calendarWeeks.push(week);
        week = Array(7).fill(null);
      }
    });
  }

  useEffect(() => {
    const year = new Date().getFullYear();
    setCurrentYear(year);

    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          localStorage.removeItem("token");
          router.replace("/login");
          return;
        }

        const data = await response.json();

        setUser(data.user);

        // Mengambil statistik habit
        const statisticsResponse = await fetch(
          "http://localhost:5000/api/habits/statistics",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (statisticsResponse.ok) {
          const statisticsData = await statisticsResponse.json();
          setStatistics(statisticsData.statistics);
        }

        // Mengambil data streak
        const streakResponse = await fetch(
          "http://localhost:5000/api/habits/streak",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (streakResponse.ok) {
          const streakData = await streakResponse.json();
          setStreak(streakData.streak);
        }

        // Mengambil daftar habit
        const habitsResponse = await fetch(
          "http://localhost:5000/api/habits/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (habitsResponse.ok) {
          const habitsData = await habitsResponse.json();
          setHabits(habitsData.habits);
        }


        const activityResponse = await fetch(
          `http://localhost:5000/api/habits/activity?year=${year}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (activityResponse.ok) {
          const activityData = await activityResponse.json();
          setActivity(activityData.activity);
        }

        setCheckingAuth(false);
      } catch {
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);


  const handleCompleteHabit = async (habitId: number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/habits/${habitId}/complete`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Gagal menyelesaikan habit.");
        return;
      }

      alert(data.message);
      window.location.reload();
    } catch {
      alert("Tidak dapat terhubung ke server.");
    }
  };


  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d12] text-zinc-400">
        Checking authentication...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0d12] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-white/5 bg-[#0e1017] p-6 md:flex md:flex-col">
          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold">
              H
            </div>
            <div>
              <h1 className="font-semibold">HabitFlow</h1>
              <p className="text-xs text-zinc-500">Personal Dashboard</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-600">
            Menu
          </p>

          <nav className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl bg-violet-500/10 px-4 py-3 text-sm text-violet-400">
              <span>▦</span> Dashboard
            </div>
            <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-zinc-500">
              <span>✓</span> My Habits
            </div>
            <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-zinc-500">
              <span>▤</span> History
            </div>
            <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-zinc-500">
              <span>⚙</span> Settings
            </div>
          </nav>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              router.replace("/login");
            }}
            className="mb-4 w-full rounded-xl border border-red-500/20 px-4 py-3 text-left text-sm text-red-400 transition hover:bg-red-500/10"
          >
            ↪ Logout
          </button>

          <div className="mt-auto rounded-2xl border border-white/5 bg-[#151823] p-4">
            <p className="text-sm font-medium">Stay consistent!</p>
            <p className="mt-2 text-xs leading-5 text-zinc-500">
              Small progress every day leads to big results.
            </p>
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
          <header className="mb-10 flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">Wednesday, December 24, 2026</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                Good evening, {user?.username ?? "there"}! <span className="text-violet-400">✦</span>
              </h2>
              <p className="mt-2 text-sm text-zinc-500">
                Let&apos;s make today count.
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#191d29] font-semibold">
              H
            </div>
          </header>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total XP" value={String(user?.total_xp ?? 0)} detail="+120 XP earned" icon="✦" />
            <StatCard label="Current Level" value={`Level ${user?.level ?? 1}`} detail="Keep leveling up" icon="♛" />
            <StatCard
              label="Current Streak"
              value={`${streak?.currentStreak ?? 0} Day`}
              detail={`Longest: ${streak?.longestStreak ?? 0} days`}
              icon="♨"
            />
            <StatCard
              label="Completed Today"
              value={String(statistics?.completedToday ?? 0)}
              detail="Keep going!"
              icon="✓"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <div className="rounded-2xl border border-white/5 bg-[#11141d] p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">My Habits</h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Your daily activities
                    </p>
                  </div>
                  <button className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium transition hover:bg-violet-500">
                    + Add Habit
                  </button>
                </div>

                <div className="space-y-3">
                  {habits.filter((habit) => !habit.isArchived).map((habit) => (
                    <div
                      key={habit.id}
                      className="flex flex-col gap-4 rounded-xl border border-white/5 bg-[#171b26] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="h-10 w-1 rounded-full"
                          style={{ backgroundColor: habit.color }}
                        />
                        <div>
                          <h4 className="text-sm font-medium">{habit.name}</h4>
                          <p className="mt-1 text-xs text-zinc-500">
                            {habit.description || "No description"}
                          </p>
                          <p className="mt-2 text-xs text-zinc-600">
                            {habit.startTime || "No time set"} · {habit.durationMin} min · +{habit.xpPerCompletion} XP
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            setSelectedHabitId(habit.id);

                            const token = localStorage.getItem("token");

                            const response = await fetch(
                              "http://localhost:5000/api/habits/history",
                              {
                                headers: {
                                  Authorization: `Bearer ${token}`,
                                },
                              }
                            );

                            if (response.ok) {
                              const data = await response.json();

                              setHabitHistory(
                                data.history.filter(
                                  (item: HabitHistory) => item.habit_id === habit.id
                                )
                              );
                            }
                          }}
                          className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-400 transition hover:border-violet-500 hover:text-violet-400"
                        >
                          Details
                        </button>

                        <button
                          onClick={() => handleCompleteHabit(habit.id)}
                          className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-400 transition hover:border-violet-500 hover:text-violet-400"
                        >
                          Complete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedHabitId !== null && (
                  <div className="mt-6 rounded-2xl border border-white/5 bg-[#171b26] p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">Habit History</h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          Completion history for this habit
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedHabitId(null);
                          setHabitHistory([]);
                        }}
                        className="text-xs text-zinc-500 transition hover:text-white"
                      >
                        Close
                      </button>
                    </div>

                    {habitHistory.length === 0 ? (
                      <p className="py-6 text-center text-sm text-zinc-500">
                        Belum ada riwayat penyelesaian untuk habit ini.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {habitHistory.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-xl border border-white/5 bg-[#11141d] p-4"
                          >
                            <div>
                              <p className="text-sm font-medium">
                                {item.completed_date}
                              </p>
                              <p className="mt-1 text-xs text-zinc-500">
                                {item.completed_at}
                              </p>
                            </div>

                            <span className="text-sm font-semibold text-violet-400">
                              +{item.xp_earned} XP
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/5 bg-[#11141d] p-6">
                <div className="mb-6">
                  <h3 className="font-semibold">Daily Activity</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Your consistency throughout the year
                  </p>
                </div>

                <div className="overflow-x-auto activity-scrollbar">
                  <div className="flex gap-3 min-w-max">
                    <div className="flex flex-col gap-1 text-[10px] text-zinc-500 pt-0">
                      <div className="h-4" />
                      <div className="h-3 flex items-center">Sun</div>
                      <div className="h-3 flex items-center">Mon</div>
                      <div className="h-3 flex items-center">Tue</div>
                      <div className="h-3 flex items-center">Wed</div>
                      <div className="h-3 flex items-center">Thu</div>
                      <div className="h-3 flex items-center">Fri</div>
                      <div className="h-3 flex items-center">Sat</div>
                    </div>
                    {calendarWeeks.map((week, weekIndex) => (
                      <div key={weekIndex} className="flex flex-col gap-1">
                        <div className="h-4 text-[10px] text-zinc-500 whitespace-nowrap">
                          {week.find((day) => day?.date.endsWith("-01")) &&
                            new Date(
                              `${week.find((day) => day?.date.endsWith("-01"))!.date}T00:00:00`
                            ).toLocaleString("en-US", { month: "short" })}
                        </div>

                        {week.map((day, dayIndex) => {
                          if (!day) {
                            return (
                              <div
                                key={`empty-${dayIndex}`}
                                className="h-3 w-3"
                              />
                            );
                          }

                          const level =
                            day.completedCount === 0
                              ? 0
                              : day.completedCount === 1
                                ? 1
                                : day.completedCount === 2
                                  ? 2
                                  : day.completedCount <= 4
                                    ? 3
                                    : 4;

                          const colors = [
                            "bg-[#252936]",
                            "bg-violet-950",
                            "bg-violet-800",
                            "bg-violet-600",
                            "bg-violet-400",
                          ];

                          return (
                            <div
                              key={day.date}
                              className="relative"
                              onMouseEnter={(event) => {
                                const rect = event.currentTarget.getBoundingClientRect();

                                const placement = rect.top > 100 ? "top" : "bottom";

                                setHoveredActivity({
                                  activity: day,
                                  top: placement === "top" ? rect.top - 8 : rect.bottom + 8,
                                  left: rect.left + rect.width / 2,
                                  placement,
                                });
                              }}
                              onMouseLeave={() => setHoveredActivity(null)}
                            >
                              <div
                                className={`h-3 w-3 rounded-sm ${colors[level]} cursor-pointer`}
                              />

                              {hoveredActivity?.activity.date === day.date && (
                                <div
                                  className="fixed z-[100] whitespace-nowrap rounded-lg border border-white/10 bg-[#1c202c] px-3 py-2 shadow-xl"
                                  style={{
                                    top: hoveredActivity.top,
                                    left: hoveredActivity.left,
                                    transform:
                                      hoveredActivity.placement === "top"
                                        ? "translate(-50%, -100%)"
                                        : "translate(-50%, 0)",
                                  }}
                                >
                                  <p className="mb-1 text-xs font-semibold text-white">
                                    {new Date(`${day.date}T00:00:00`).toLocaleDateString(
                                      "en-US",
                                      {
                                        weekday: "long",
                                        month: "long",
                                        day: "numeric",
                                        year: "numeric",
                                      }
                                    )}
                                  </p>

                                  <p className="text-xs text-zinc-400">
                                    {day.completedCount}{" "}
                                    {day.completedCount === 1 ? "habit completed" : "habits completed"}
                                  </p>

                                  <p className="text-xs text-violet-400">
                                    {day.totalXp} XP earned
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 text-xs text-zinc-600">
                  Less
                  {["bg-[#252936]", "bg-violet-950", "bg-violet-800", "bg-violet-600", "bg-violet-400"].map((color) => (
                    <div key={color} className={`h-3 w-3 rounded-sm ${color}`} />
                  ))}
                  More
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-white/5 bg-[#11141d] p-6">
                <h3 className="font-semibold">Level Progress</h3>
                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold">{user?.total_xp ?? 0} XP</p>
                    <p className="mt-1 text-xs text-zinc-500">Total experience</p>
                  </div>
                  <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-sm text-violet-400">
                    {`Level ${user?.level ?? 1}`}
                  </span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#252936]">
                  <div className="h-full w-3/5 rounded-full bg-violet-500" />
                </div>
                <p className="mt-3 text-xs text-zinc-500">
                  Progress preview · 60%
                </p>
              </div>

              <div className="rounded-2xl border border-white/5 bg-[#11141d] p-6">
                <h3 className="font-semibold">Today&apos;s Focus</h3>
                <p className="mt-2 text-xs text-zinc-500">
                  Keep your attention on what matters.
                </p>
                <div className="mt-6 space-y-4">
                  <FocusItem label="Habits completed" value="1 of 3" />
                  <FocusItem label="XP earned today" value="20 XP" />
                  <FocusItem label="Remaining habits" value="2" />
                </div>
              </div>
            </div>
          </div>

          <footer className="mt-10 text-center text-xs text-zinc-700">
            HabitFlow · Build better habits, one day at a time.
          </footer>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-[#11141d] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">{label}</p>
        <span className="text-lg text-violet-400">{icon}</span>
      </div>
      <p className="mt-4 text-2xl font-semibold">{value}</p>
      <p className="mt-2 text-xs text-zinc-600">{detail}</p>
    </div>
  );
}

function FocusItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
      <span className="text-xs text-zinc-500">{label}</span>
      <span className="text-xs font-medium text-zinc-300">{value}</span>
    </div>
  );
}


interface User {
  id: number;
  username: string;
  email: string;
  total_xp: number;
  level: number;
  created_at: string;
}


interface Statistics {
  totalHabits: number;
  completedToday: number;
  completedThisWeek: number;
  totalXp: number;
  level: number;
  completionRate: number;
}


interface Streak {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
}


interface Activity {
  date: string;
  completedCount: number;
  totalXp: number;
}


interface HabitHistory {
  id: number;
  habit_id: number;
  habit_name: string;
  habit_color: string;
  completed_date: string;
  completed_at: string;
  xp_earned: number;
  notes: string | null;
}


interface Habit {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  color: string;
  durationMin: number;
  xpPerCompletion: number;
  scheduleType: "daily" | "weekdays" | "custom";
  scheduleDays: number[] | null;
  startTime: string | null;
  isArchived: boolean;
  createdAt: string;
}

