import { addDays } from '../lib/dates.js';

// Converts the AI's numbered days into dated tasks the student can tick off.
export function daysToTasks(days, startKey) {
  return days.flatMap((entry) =>
    entry.tasks.map((task, i) => ({
      id: `${entry.day}-${i}-${Math.random().toString(36).slice(2, 8)}`,
      date: addDays(startKey, entry.day - 1),
      title: task.title,
      topic: task.topic,
      type: task.type,
      minutes: task.minutes,
      done: false,
      awarded: false,
    })),
  );
}

// When a plan is adapted, finished and past tasks stay; the remaining schedule is replaced.
export function mergeAdaptedTasks(existing, replacement, today) {
  const kept = existing.filter((task) => task.done || task.date < today);
  return [...kept, ...replacement].sort((a, b) => a.date.localeCompare(b.date));
}

export function groupTasks(tasks, today) {
  return {
    today: tasks.filter((t) => t.date === today && !t.done),
    overdue: tasks.filter((t) => t.date < today && !t.done),
    upcoming: tasks.filter((t) => t.date > today && !t.done),
    completed: tasks.filter((t) => t.done),
  };
}
