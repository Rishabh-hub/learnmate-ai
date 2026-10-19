import { AppError } from '../utils/AppError.js';

const incomplete = (what) => new AppError(502, 'AI_BAD_FORMAT', `The AI returned an incomplete ${what}. Please try again.`);
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const list = (value) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

function matchTopic(topic, allowed) {
  const given = text(topic);
  if (!allowed?.length) return given || 'General';
  return allowed.find((name) => name.toLowerCase() === given.toLowerCase()) ?? allowed[0];
}

export function normalizeTopics(data) {
  const topics = [...new Set(list(data?.topics))].slice(0, 20);
  if (topics.length === 0) throw incomplete('topic list');
  return topics;
}

export function normalizeNotes(data) {
  const detailed = data?.detailed ?? {};
  const notes = {
    summary: text(data?.summary),
    detailed: {
      concepts: list(detailed.concepts),
      definitions: (Array.isArray(detailed.definitions) ? detailed.definitions : [])
        .map((entry) => ({ term: text(entry?.term), meaning: text(entry?.meaning) }))
        .filter((entry) => entry.term && entry.meaning),
      examples: list(detailed.examples),
      formulas: list(detailed.formulas),
      importantPoints: list(detailed.importantPoints),
    },
    quickRevision: list(data?.quickRevision),
    importantQuestions: list(data?.importantQuestions),
  };
  if (!notes.summary || (notes.detailed.concepts.length === 0 && notes.detailed.importantPoints.length === 0)) {
    throw incomplete('set of notes');
  }
  return notes;
}

function normalizeMcq(item, allowedTopics) {
  const options = list(item?.options);
  const correctIndex = Number(item?.correctIndex);
  const question = text(item?.question);
  if (!question || options.length !== 4 || new Set(options).size !== 4) return null;
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) return null;
  return {
    type: 'mcq',
    question,
    options,
    correctIndex,
    explanation: text(item?.explanation),
    topic: matchTopic(item?.topic, allowedTopics),
    marks: 1,
  };
}

export function normalizeQuiz(data, { topics, count }) {
  const questions = (Array.isArray(data?.questions) ? data.questions : [])
    .map((item) => normalizeMcq(item, topics))
    .filter(Boolean)
    .slice(0, count);
  if (questions.length < Math.min(3, count)) throw incomplete('quiz');
  return questions;
}

export function normalizeFlashcards(data, { topics, count }) {
  const cards = (Array.isArray(data?.cards) ? data.cards : [])
    .map((card) => ({ front: text(card?.front), back: text(card?.back), topic: matchTopic(card?.topic, topics) }))
    .filter((card) => card.front && card.back)
    .slice(0, count);
  if (cards.length === 0) throw incomplete('set of flashcards');
  return cards;
}

export function normalizeMockTest(data, { topics, count, format }) {
  const questions = (Array.isArray(data?.questions) ? data.questions : [])
    .map((item) => {
      if (item?.type === 'short') {
        const question = text(item.question);
        const modelAnswer = text(item.modelAnswer);
        if (!question || !modelAnswer) return null;
        const marks = Math.min(10, Math.max(1, Math.round(Number(item.marks)) || 3));
        return {
          type: 'short',
          question,
          modelAnswer,
          keyPoints: list(item.keyPoints),
          topic: matchTopic(item.topic, topics),
          marks,
        };
      }
      return normalizeMcq(item, topics);
    })
    .filter((item) => item && (format === 'mixed' || item.type === format))
    .slice(0, count);
  if (questions.length < Math.min(3, count)) throw incomplete('mock test');
  return questions;
}

const TASK_TYPES = ['study', 'quiz', 'flashcards', 'revision', 'mock-test', 'final-revision'];

// Keeps each day within the student's time budget even if the AI over-schedules.
export function normalizePlan(data, { totalDays, hoursPerDay }) {
  const budget = Math.round(hoursPerDay * 60);
  const days = (Array.isArray(data?.days) ? data.days : [])
    .map((entry) => {
      const day = Math.round(Number(entry?.day));
      let tasks = (Array.isArray(entry?.tasks) ? entry.tasks : [])
        .map((task) => ({
          title: text(task?.title),
          topic: text(task?.topic) || 'General',
          type: TASK_TYPES.includes(task?.type) ? task.type : 'study',
          minutes: Math.min(240, Math.max(10, Math.round(Number(task?.minutes) || 30))),
        }))
        .filter((task) => task.title)
        .slice(0, 8);

      const total = tasks.reduce((sum, task) => sum + task.minutes, 0);
      if (total > budget * 1.1) {
        const scale = budget / total;
        tasks = tasks.map((task) => ({ ...task, minutes: Math.max(10, Math.round((task.minutes * scale) / 5) * 5) }));
      }
      return { day, tasks };
    })
    .filter((entry) => Number.isInteger(entry.day) && entry.day >= 1 && entry.day <= totalDays && entry.tasks.length > 0)
    .sort((a, b) => a.day - b.day);

  if (days.length === 0) throw incomplete('study plan');
  return days;
}

export function normalizeAdvice(data) {
  const advice = (Array.isArray(data?.advice) ? data.advice : [])
    .map((entry) => ({
      topic: text(entry?.topic),
      reason: text(entry?.reason),
      actions: list(entry?.actions).slice(0, 4),
      minutes: Math.min(180, Math.max(10, Math.round(Number(entry?.minutes)) || 30)),
    }))
    .filter((entry) => entry.topic && entry.actions.length > 0);
  if (advice.length === 0) throw incomplete('revision advice');
  return advice;
}
