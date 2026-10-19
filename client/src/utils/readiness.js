import { millis } from './stats.js';

const WEIGHTS = { accuracy: 0.6, completion: 0.25, mock: 0.15 };

// Estimates exam readiness from quiz accuracy on the plan's topics, how many due tasks are done,
// and the latest mock test. Missing inputs are left out and reported, never guessed.
export function computeReadiness({ tasks, topicStats, mockResults, topics, today }) {
  const relevant = topicStats.filter((stat) => topics.includes(stat.topic));
  const earned = relevant.reduce((sum, stat) => sum + stat.earned, 0);
  const total = relevant.reduce((sum, stat) => sum + stat.total, 0);

  const due = tasks.filter((task) => task.date <= today);
  const latestMock = [...mockResults].sort((a, b) => millis(b.takenAt) - millis(a.takenAt))[0];

  const parts = {
    accuracy: total > 0 ? Math.round((earned / total) * 100) : null,
    completion: due.length > 0 ? Math.round((due.filter((task) => task.done).length / due.length) * 100) : null,
    mock: latestMock ? latestMock.percentage : null,
  };

  const available = Object.keys(parts).filter((key) => parts[key] != null);
  const missing = Object.keys(parts).filter((key) => parts[key] == null);
  if (available.length === 0) return { percent: null, parts, missing };

  const weightSum = available.reduce((sum, key) => sum + WEIGHTS[key], 0);
  const percent = Math.round(available.reduce((sum, key) => sum + parts[key] * WEIGHTS[key], 0) / weightSum);
  return { percent, parts, missing };
}
