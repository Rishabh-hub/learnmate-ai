import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseJsonResponse } from '../src/services/jsonGuard.js';
import {
  normalizeFlashcards,
  normalizeMockTest,
  normalizeNotes,
  normalizePlan,
  normalizeQuiz,
} from '../src/services/schemas.js';

const goodMcq = { question: 'What is X?', options: ['a', 'b', 'c', 'd'], correctIndex: 2, explanation: 'Because.', topic: 'corrosion' };

test('parseJsonResponse strips markdown fences', () => {
  assert.deepEqual(parseJsonResponse('```json\n{"a":1}\n```'), { a: 1 });
});

test('parseJsonResponse rejects unreadable text', () => {
  assert.throws(() => parseJsonResponse('not json'), /unreadable/);
});

test('normalizeQuiz keeps valid questions and snaps topics to the allowed list', () => {
  const data = { questions: [goodMcq, goodMcq, goodMcq, { ...goodMcq, options: ['a', 'a', 'b', 'c'] }, { ...goodMcq, correctIndex: 7 }] };
  const questions = normalizeQuiz(data, { topics: ['Corrosion', 'Polymers'], count: 10 });
  assert.equal(questions.length, 3);
  assert.equal(questions[0].topic, 'Corrosion');
});

test('normalizeQuiz throws when too few valid questions remain', () => {
  assert.throws(() => normalizeQuiz({ questions: [goodMcq] }, { topics: [], count: 10 }), /incomplete/);
});

test('normalizeFlashcards drops empty cards and respects count', () => {
  const cards = normalizeFlashcards(
    { cards: [{ front: 'Q1', back: 'A1' }, { front: '', back: 'A2' }, { front: 'Q3', back: 'A3' }] },
    { topics: [], count: 1 },
  );
  assert.equal(cards.length, 1);
  assert.equal(cards[0].topic, 'General');
});

test('normalizeMockTest honours the requested format', () => {
  const short = { type: 'short', question: 'Explain.', modelAnswer: 'Answer.', keyPoints: ['k'], marks: 4, topic: 'T' };
  const data = { questions: [goodMcq, goodMcq, goodMcq, short, short, short] };
  assert.equal(normalizeMockTest(data, { topics: [], count: 10, format: 'mixed' }).length, 6);
  assert.equal(normalizeMockTest(data, { topics: [], count: 10, format: 'short' }).length, 3);
});

test('normalizeNotes requires a summary and core content', () => {
  assert.throws(() => normalizeNotes({ summary: '' }), /incomplete/);
  const notes = normalizeNotes({
    summary: 'S',
    detailed: { concepts: ['c'], definitions: [{ term: 't', meaning: 'm' }, { term: '', meaning: 'x' }] },
  });
  assert.equal(notes.detailed.definitions.length, 1);
  assert.deepEqual(notes.quickRevision, []);
});

test('normalizePlan drops out-of-range days and scales over-booked days', () => {
  const data = {
    days: [
      { day: 1, tasks: [{ title: 'A', topic: 'T', type: 'study', minutes: 120 }, { title: 'B', topic: 'T', type: 'quiz', minutes: 120 }] },
      { day: 9, tasks: [{ title: 'Late', topic: 'T', type: 'study', minutes: 30 }] },
    ],
  };
  const days = normalizePlan(data, { totalDays: 5, hoursPerDay: 2 });
  assert.equal(days.length, 1);
  const total = days[0].tasks.reduce((sum, task) => sum + task.minutes, 0);
  assert.ok(total <= 130, `scaled total was ${total}`);
});
