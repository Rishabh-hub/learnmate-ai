import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chunkPages, groupIntoParts } from '../src/lib/chunker.js';
import { addDays, daysBetween, lastNDays } from '../src/lib/dates.js';
import { notesToMarkdown } from '../src/lib/notesFormat.js';
import { BADGES, statsForBadges } from '../src/utils/badges.js';
import { computeLearningHealth } from '../src/utils/learningHealth.js';
import { daysToTasks, groupTasks, mergeAdaptedTasks } from '../src/utils/planTasks.js';
import { computeReadiness } from '../src/utils/readiness.js';
import { buildResult, weakTopicsFromBreakdown } from '../src/utils/scoring.js';
import { computeTopicStats, effectiveStreak, strongTopics, weakTopics } from '../src/utils/stats.js';
import { levelFromXp, nextStreak } from '../src/utils/xp.js';

const mcq = (topic, correctIndex = 1) => ({ type: 'mcq', question: 'Q', options: ['a', 'b', 'c', 'd'], correctIndex, explanation: 'E', topic, marks: 1 });

test('dates: addDays, daysBetween and lastNDays agree', () => {
  assert.equal(addDays('2026-10-31', 1), '2026-11-01');
  assert.equal(daysBetween('2026-10-16', '2026-10-28'), 12);
  assert.deepEqual(lastNDays(3, '2026-10-16'), ['2026-10-14', '2026-10-15', '2026-10-16']);
});

test('chunker: respects size, keeps order, records pages', () => {
  const sentence = 'Corrosion damages metal surfaces over time. ';
  const pages = [
    { page: 1, text: sentence.repeat(60) },
    { page: 2, text: sentence.repeat(60) },
  ];
  const chunks = chunkPages(pages, 500);
  assert.ok(chunks.length > 5);
  assert.ok(chunks.every((chunk) => chunk.text.length <= 500));
  assert.deepEqual(chunks.map((chunk) => chunk.index), chunks.map((_, i) => i));
  assert.equal(chunks[0].page, 1);
  assert.equal(chunks.at(-1).page, 2);
});

test('chunker: cuts text that has no sentence ends', () => {
  const chunks = chunkPages([{ page: 1, text: 'x'.repeat(4000) }], 1500);
  assert.equal(chunks.length, 3);
  assert.ok(chunks.every((chunk) => chunk.text.length <= 1500));
});

test('chunker: groups chunks into numbered parts', () => {
  const chunks = Array.from({ length: 45 }, (_, index) => ({ index, text: 't', page: 1 }));
  const parts = groupIntoParts(chunks, 20);
  assert.deepEqual(parts.map((p) => p.chunks.length), [20, 20, 5]);
  assert.deepEqual(parts.map((p) => p.part), [0, 1, 2]);
});

test('scoring: marks multiple choice automatically', () => {
  const result = buildResult([mcq('A'), mcq('A'), mcq('B')], [1, 0, null]);
  assert.equal(result.score, 1);
  assert.equal(result.percentage, 33);
  assert.equal(result.attempted, 2);
  assert.equal(result.accuracy, 50);
  assert.deepEqual(result.items.map((i) => i.status), ['correct', 'incorrect', 'skipped']);
  assert.deepEqual(result.topicBreakdown, [
    { topic: 'A', earned: 1, total: 2 },
    { topic: 'B', earned: 0, total: 1 },
  ]);
});

test('scoring: short answers use the student self-marks and weighted marks', () => {
  const short = { type: 'short', question: 'Explain', modelAnswer: 'M', keyPoints: ['k'], marks: 4, topic: 'C' };
  const result = buildResult([mcq('C'), short], [1, 'my answer'], { 1: 0.5 });
  assert.equal(result.totalMarks, 5);
  assert.equal(result.score, 3);
  assert.equal(result.items[1].status, 'partial');
});

test('scoring: weak topics are those under 60%', () => {
  const weak = weakTopicsFromBreakdown([
    { topic: 'A', earned: 1, total: 4 },
    { topic: 'B', earned: 3, total: 4 },
  ]);
  assert.deepEqual(weak, [{ topic: 'A', percentage: 25 }]);
});

test('stats: only the latest three attempts count, so improvement shows', () => {
  const attempt = (n, earned) => ({ docId: 'd', docTitle: 'Doc', takenAt: n, topicBreakdown: [{ topic: 'Fourier', earned, total: 4 }] });
  const results = [attempt(1, 0), attempt(2, 0), attempt(3, 4), attempt(4, 4), attempt(5, 4)];
  const [stat] = computeTopicStats(results);
  assert.equal(stat.attempts, 3);
  assert.equal(stat.accuracy, 1);
  assert.equal(strongTopics([stat]).length, 1);
  assert.equal(weakTopics([stat]).length, 0);
});

test('stats: a topic needs enough evidence before it is called weak', () => {
  const results = [{ docId: 'd', takenAt: 1, topicBreakdown: [{ topic: 'Thin', earned: 0, total: 2 }, { topic: 'Poor', earned: 1, total: 5 }] }];
  const weak = weakTopics(computeTopicStats(results)).map((s) => s.topic);
  assert.deepEqual(weak, ['Poor']);
});

test('stats: stale streaks read as zero', () => {
  const streak = { current: 5, longest: 5, lastStudyDate: '2026-10-10' };
  assert.equal(effectiveStreak(streak, '2026-10-16'), 0);
  assert.equal(effectiveStreak({ ...streak, lastStudyDate: '2026-10-15' }, '2026-10-16'), 5);
});

test('xp: streak continues, holds, and resets', () => {
  const start = { current: 2, longest: 4, lastStudyDate: '2026-10-15' };
  assert.equal(nextStreak(start, '2026-10-16').current, 3);
  assert.equal(nextStreak({ ...start, lastStudyDate: '2026-10-16' }, '2026-10-16').current, 2);
  const reset = nextStreak({ ...start, lastStudyDate: '2026-10-10' }, '2026-10-16');
  assert.equal(reset.current, 1);
  assert.equal(reset.longest, 4);
  assert.equal(nextStreak(null, '2026-10-16').current, 1);
  assert.equal(levelFromXp(0), 1);
  assert.equal(levelFromXp(250), 2);
});

test('learning health: leaves out missing parts and re-weights', () => {
  const empty = computeLearningHealth({ results: [], sessions: [], tasks: [], today: '2026-10-16' });
  assert.equal(empty.score, null);

  const onlyQuiz = computeLearningHealth({ results: [{ percentage: 80, takenAt: 1 }], sessions: [], tasks: [], today: '2026-10-16' });
  assert.equal(onlyQuiz.score, 80);

  const sessions = Array.from({ length: 7 }, (_, i) => ({ date: addDays('2026-10-16', -i), activity: 'flashcards', minutes: 20 }));
  const full = computeLearningHealth({
    results: [{ percentage: 80, takenAt: 1 }],
    sessions,
    tasks: [{ done: true }, { done: false }],
    today: '2026-10-16',
  });
  assert.equal(full.parts.consistency, 50);
  assert.equal(full.parts.completion, 50);
  assert.equal(full.parts.revision, 100);
  assert.equal(full.score, 70);
});

test('readiness: combines available parts and reports missing ones', () => {
  const none = computeReadiness({ tasks: [], topicStats: [], mockResults: [], topics: ['A'], today: '2026-10-16' });
  assert.equal(none.percent, null);
  assert.deepEqual(none.missing, ['accuracy', 'completion', 'mock']);

  const readiness = computeReadiness({
    tasks: [{ date: '2026-10-15', done: true }, { date: '2026-10-16', done: false }, { date: '2026-10-20', done: false }],
    topicStats: [{ topic: 'A', earned: 8, total: 10 }, { topic: 'Other', earned: 0, total: 10 }],
    mockResults: [{ percentage: 60, takenAt: 5 }],
    topics: ['A'],
    today: '2026-10-16',
  });
  assert.deepEqual(readiness.parts, { accuracy: 80, completion: 50, mock: 60 });
  assert.equal(readiness.percent, Math.round(80 * 0.6 + 50 * 0.25 + 60 * 0.15));
});

test('plan tasks: dated from day numbers, grouped, and adapted without losing progress', () => {
  const tasks = daysToTasks(
    [{ day: 1, tasks: [{ title: 'Read', topic: 'A', type: 'study', minutes: 30 }] }, { day: 3, tasks: [{ title: 'Quiz', topic: 'A', type: 'quiz', minutes: 20 }] }],
    '2026-10-16',
  );
  assert.deepEqual(tasks.map((t) => t.date), ['2026-10-16', '2026-10-18']);

  tasks[0].done = true;
  const groups = groupTasks(tasks, '2026-10-17');
  assert.equal(groups.completed.length, 1);
  assert.equal(groups.upcoming.length, 1);

  const replacement = daysToTasks([{ day: 1, tasks: [{ title: 'New', topic: 'B', type: 'study', minutes: 30 }] }], '2026-10-17');
  const merged = mergeAdaptedTasks(tasks, replacement, '2026-10-17');
  assert.deepEqual(merged.map((t) => t.title), ['Read', 'New']);
});

test('badges: earned from real stats', () => {
  const results = [
    { kind: 'quiz', percentage: 95, questionCount: 10, attempted: 10 },
    { kind: 'quiz', percentage: 100, questionCount: 3, attempted: 3 },
    { kind: 'mock', percentage: 70, questionCount: 20, attempted: 20 },
  ];
  const stats = statsForBadges({ results, streak: { longest: 7 }, readiness: null });
  const earned = BADGES.filter((badge) => badge.check(stats)).map((badge) => badge.id);
  assert.deepEqual(earned.sort(), ['chapter-master', 'first-mock', 'first-quiz', 'streak-7']);
  assert.ok(!BADGES.find((b) => b.id === 'exam-ready').check(stats));
});

test('notes format: produces readable Markdown', () => {
  const notes = {
    summary: 'S',
    detailed: { concepts: ['c1'], definitions: [{ term: 'T', meaning: 'M' }], examples: [], formulas: ['E = mc^2'], importantPoints: ['p'] },
    quickRevision: ['q'],
    importantQuestions: ['Why?'],
  };
  const markdown = notesToMarkdown(notes, 'Title');
  assert.match(markdown, /^# Title/);
  assert.match(markdown, /- \*\*T:\*\* M/);
  assert.match(markdown, /`E = mc\^2`/);
  assert.doesNotMatch(markdown, /### Examples/);
});
