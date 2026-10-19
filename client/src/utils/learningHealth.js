import { addDays } from '../lib/dates.js';
import { averagePercentage, millis } from './stats.js';

const WINDOW_DAYS = 14;
const REVISION_ACTIVITIES = ['flashcards', 'notes', 'revision', 'final-revision'];
const WEIGHTS = { quiz: 0.4, consistency: 0.25, completion: 0.2, revision: 0.15 };

// An app-generated indicator, not a validated measure. Parts with no data yet are left out
// and the remaining parts are re-weighted, so a new student is not penalised unfairly.
export function computeLearningHealth({ results, sessions, tasks, today }) {
  const recentResults = [...results].sort((a, b) => millis(b.takenAt) - millis(a.takenAt)).slice(0, 10);
  const windowStart = addDays(today, -(WINDOW_DAYS - 1));
  const recentSessions = sessions.filter((s) => s.date >= windowStart && s.date <= today);

  const studyDays = new Set(recentSessions.map((s) => s.date)).size;
  const revisionDays = new Set(recentSessions.filter((s) => REVISION_ACTIVITIES.includes(s.activity)).map((s) => s.date)).size;

  const parts = {
    quiz: recentResults.length ? averagePercentage(recentResults) : null,
    consistency: sessions.length ? Math.round((studyDays / WINDOW_DAYS) * 100) : null,
    completion: tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : null,
    // Revising on 4 of 14 days is treated as a healthy rhythm.
    revision: sessions.length ? Math.min(100, Math.round((revisionDays / 4) * 100)) : null,
  };

  const available = Object.keys(parts).filter((key) => parts[key] != null);
  if (available.length === 0) return { score: null, label: 'No data yet', parts };

  const weightSum = available.reduce((sum, key) => sum + WEIGHTS[key], 0);
  const score = Math.round(available.reduce((sum, key) => sum + parts[key] * WEIGHTS[key], 0) / weightSum);
  return { score, label: score >= 75 ? 'Strong' : score >= 50 ? 'Steady' : 'Needs attention', parts };
}
