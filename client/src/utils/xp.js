import { addDays } from '../lib/dates.js';

export const XP_PER_LEVEL = 250;

export const levelFromXp = (xp) => Math.floor(xp / XP_PER_LEVEL) + 1;

export function levelProgress(xp) {
  return { level: levelFromXp(xp), current: xp % XP_PER_LEVEL, needed: XP_PER_LEVEL };
}

export const quizXp = (percentage) => 20 + Math.round(percentage / 5);
export const mockTestXp = (percentage) => 40 + Math.round(percentage / 4);
export const taskXp = (minutes) => Math.max(2, Math.round(minutes / 5));

// Studying on consecutive days extends the streak; missing a day restarts it at 1.
export function nextStreak(streak, today) {
  const current = streak ?? { current: 0, longest: 0, lastStudyDate: null };
  if (current.lastStudyDate === today) return current;

  const continued = current.lastStudyDate === addDays(today, -1);
  const days = continued ? (current.current ?? 0) + 1 : 1;
  return { current: days, longest: Math.max(current.longest ?? 0, days), lastStudyDate: today };
}
