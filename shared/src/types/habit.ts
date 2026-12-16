export type ScheduleType = 'daily' | 'weekdays' | 'custom';

export interface Habit {
  id: string;
  name: string;
  color: string;
  durationMin: number;
  xpPerCompletion: number;
  scheduleType: ScheduleType;
  scheduleDays: number[] | null;
  startTime: string | null;
  isArchived: boolean;
}