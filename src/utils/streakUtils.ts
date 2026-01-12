import { isYesterday, isToday, parseISO, differenceInDays, formatDate } from './dateUtils';

export interface HabitData {
  id: string;
  name: string;
  icon: string;
  category: string;
  goal: string;
  frequency: 'daily' | 'custom';
  frequencyDays: string[];
  startDate: string;
  color: string;
  order: number;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  completionDates: string[];
  createdAt: string;
  reminderTime?: string;
}

export function calculateStreak(habit: HabitData, completionDates: string[]): { currentStreak: number; bestStreak: number } {
  if (completionDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const sortedDates = [...completionDates].sort((a, b) => b.localeCompare(a));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let currentStreak = 0;
  let checkDate = new Date(today);
  
  // If not completed today, we might still have a streak from yesterday (or last scheduled day)
  if (!sortedDates.includes(formatDate(checkDate))) {
    // If today is a scheduled day and we haven't completed it yet, we check from the previous scheduled day
    // But if today is NOT a scheduled day, we also check from the previous scheduled day
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Go backwards and count consecutive scheduled completions
  while (true) {
    if (isHabitScheduledForDate(habit, checkDate)) {
      if (sortedDates.includes(formatDate(checkDate))) {
        currentStreak++;
      } else {
        // Break if we miss a scheduled day
        break;
      }
    }
    // Continue backwards
    checkDate.setDate(checkDate.getDate() - 1);
    
    // Safety break: don't go back further than start date or 10 years
    const startDate = new Date(habit.startDate);
    startDate.setHours(0, 0, 0, 0);
    if (checkDate < startDate || differenceInDays(checkDate, today) > 3650) break;
  }

  // Also include today in the streak if completed
  if (sortedDates.includes(formatDate(today)) && isHabitScheduledForDate(habit, today)) {
    // Note: The logic above already might have counted today if we started checkDate at today.
    // Let's refine the loop to be clearer.
  }

  // Recalculate best streak across all history
  let maxStreak = 0;
  let runningStreak = 0;
  let iterDate = new Date(habit.startDate);
  iterDate.setHours(0, 0, 0, 0);
  const endIter = new Date(today);

  while (iterDate <= endIter) {
    if (isHabitScheduledForDate(habit, iterDate)) {
      if (completionDates.includes(formatDate(iterDate))) {
        runningStreak++;
      } else {
        runningStreak = 0;
      }
      if (runningStreak > maxStreak) maxStreak = runningStreak;
    }
    iterDate.setDate(iterDate.getDate() + 1);
  }

  return { currentStreak, bestStreak: Math.max(habit.bestStreak || 0, maxStreak) };
}

export function isCompletedOnDate(habit: HabitData, date: Date): boolean {
  const dateStr = formatDate(date);
  return habit.completionDates.includes(dateStr);
}

export function isHabitScheduledForDate(habit: HabitData, date: Date): boolean {
  // Use UTC or local comparison carefully. For now, simple date check.
  const habitStart = new Date(habit.startDate);
  habitStart.setHours(0,0,0,0);
  const compareDate = new Date(date);
  compareDate.setHours(0,0,0,0);

  if (habitStart > compareDate) return false;
  
  if (habit.frequency === 'daily') return true;
  
  if (habit.frequency === 'custom') {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    return habit.frequencyDays.includes(dayName);
  }
  
  return true;
}

export function getWeeklyCompletions(habits: HabitData[]): { day: string; completed: number; total: number }[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const result: { day: string; completed: number; total: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    const dayName = days[date.getDay()];

    let completedCount = 0;
    let totalScheduled = 0;
    
    habits.forEach(habit => {
      if (isHabitScheduledForDate(habit, date)) {
        totalScheduled++;
        if (habit.completionDates.includes(dateStr)) {
          completedCount++;
        }
      }
    });

    result.push({ day: dayName, completed: completedCount, total: totalScheduled });
  }

  return result;
}
