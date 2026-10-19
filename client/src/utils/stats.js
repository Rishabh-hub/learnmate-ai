import { addDays } from '../lib/dates.js';

const MIN_EVIDENCE = 3; // marks needed before a topic is called weak or strong
const WEAK_BELOW = 0.6;
const STRONG_AT = 0.8;
const RECENT_ATTEMPTS = 3; // only the latest attempts count, so improvement shows up

export const millis = (timestamp) => timestamp?.toMillis?.() ?? (typeof timestamp === 'number' ? timestamp : 0);

// Per-topic accuracy from the student's most recent quiz and mock test results.
export function computeTopicStats(results) {
  const newestFirst = [...results].sort((a, b) => millis(b.takenAt) - millis(a.takenAt));
  const stats = new Map();

  for (const result of newestFirst) {
    for (const entry of result.topicBreakdown ?? []) {
      const key = `${result.docId}|${entry.topic}`;
      const stat = stats.get(key) ?? {
        key,
        docId: result.docId,
        docTitle: result.docTitle,
        topic: entry.topic,
        earned: 0,
        total: 0,
        attempts: 0,
      };
      if (stat.attempts >= RECENT_ATTEMPTS) continue;
      stat.earned += entry.earned;
      stat.total += entry.total;
      stat.attempts += 1;
      stats.set(key, stat);
    }
  }

  return [...stats.values()].map((stat) => ({ ...stat, accuracy: stat.total ? stat.earned / stat.total : 0 }));
}

export const weakTopics = (stats) =>
  stats.filter((s) => s.total >= MIN_EVIDENCE && s.accuracy < WEAK_BELOW).sort((a, b) => a.accuracy - b.accuracy);

export const strongTopics = (stats) =>
  stats.filter((s) => s.total >= MIN_EVIDENCE && s.accuracy >= STRONG_AT).sort((a, b) => b.accuracy - a.accuracy);

export function overallAccuracy(results) {
  const total = results.reduce((sum, r) => sum + (r.totalMarks ?? 0), 0);
  if (total === 0) return null;
  return Math.round((results.reduce((sum, r) => sum + (r.score ?? 0), 0) / total) * 100);
}

export function averagePercentage(results) {
  if (results.length === 0) return null;
  return Math.round(results.reduce((sum, r) => sum + (r.percentage ?? 0), 0) / results.length);
}

export const questionsAttempted = (results) => results.reduce((sum, r) => sum + (r.attempted ?? 0), 0);

export const totalMinutes = (sessions) => sessions.reduce((sum, s) => sum + (s.minutes ?? 0), 0);

export const minutesOn = (sessions, dateKey) =>
  sessions.filter((s) => s.date === dateKey).reduce((sum, s) => sum + (s.minutes ?? 0), 0);

export function minutesByDay(sessions, dayKeys) {
  return dayKeys.map((date) => ({ date, minutes: Math.round(minutesOn(sessions, date)) }));
}

// A streak that was not continued yesterday or today has ended.
export function effectiveStreak(streak, today) {
  if (!streak?.lastStudyDate) return 0;
  return streak.lastStudyDate === today || streak.lastStudyDate === addDays(today, -1) ? streak.current ?? 0 : 0;
}
