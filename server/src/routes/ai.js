import { Router } from 'express';
import { buildChatSystem } from '../prompts/chat.js';
import { buildFlashcardsPrompt } from '../prompts/flashcards.js';
import { buildMockTestPrompt } from '../prompts/mockTest.js';
import { buildQuizPrompt } from '../prompts/mcq.js';
import { buildNotesPrompt } from '../prompts/notes.js';
import { buildStudyPlanPrompt } from '../prompts/studyPlan.js';
import { buildTopicsPrompt } from '../prompts/topics.js';
import { buildWeakTopicsPrompt } from '../prompts/weakTopics.js';
import { getMaterial } from '../services/documents.js';
import { generateChat, generateJson } from '../services/gemini.js';
import {
  normalizeAdvice,
  normalizeFlashcards,
  normalizeMockTest,
  normalizeNotes,
  normalizePlan,
  normalizeQuiz,
  normalizeTopics,
} from '../services/schemas.js';
import { AppError } from '../utils/AppError.js';
import * as v from '../utils/validate.js';

const router = Router();

const sectionList = (selected) => selected.map((chunk) => ({ section: chunk.index + 1, page: chunk.page ?? null }));

// Shared by quiz, flashcards, and mock test: optional topic narrows what is sent to the AI.
function topicScope(material, topic) {
  return topic ? [topic] : material.topics;
}

// Authenticated end-to-end check: valid Firebase token in, Gemini JSON answer out.
router.get('/ping', async (req, res) => {
  const result = await generateJson({
    system: 'You are LearnMate AI, a friendly study assistant. Reply only with the JSON requested.',
    prompt:
      'Return a JSON object with two string fields: "status" set to "ok", and "message" containing one short, encouraging sentence for a college student about to study.',
  });
  res.json({ status: 'ok', uid: req.user.uid, ai: result });
});

router.post('/topics', async (req, res) => {
  const docId = v.docId(req.body?.docId);
  const material = await getMaterial(req.user.uid, docId, { maxChars: 24_000 });
  const data = await generateJson({ ...buildTopicsPrompt({ context: material.context, title: material.title }) });
  res.json({ topics: normalizeTopics(data) });
});

router.post('/notes', async (req, res) => {
  const docId = v.docId(req.body?.docId);
  const topic = v.str(req.body?.topic, 'topic', { optional: true, max: 120 });

  // Keep note-generation requests small enough to return reliably during a live demo.
  const material = await getMaterial(req.user.uid, docId, { query: topic, maxChars: 8_000 });
  const data = await generateJson({
    ...buildNotesPrompt({ context: material.context, title: material.title, topic }),
    maxOutputTokens: 4096,
  });
  res.json({ notes: normalizeNotes(data), sources: sectionList(material.selected), matched: topic ? material.matched : true });
});

router.post('/chat', async (req, res) => {
  const incoming = req.body?.messages;
  if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > 40) {
    throw new AppError(400, 'BAD_INPUT', 'The conversation is missing or too long.');
  }

  let messages = incoming.slice(-10).map((message) => ({
    role: v.oneOf(message?.role, 'role', ['user', 'assistant']),
    content: v.str(message?.content, 'content', { max: 4000 }),
  }));
  while (messages.length > 0 && messages[0].role !== 'user') messages.shift();
  if (messages.length === 0 || messages.at(-1).role !== 'user') {
    throw new AppError(400, 'BAD_INPUT', 'The last message must be a question from you.');
  }

  const hasDocument = Boolean(req.body?.docId);
  let material = null;
  if (hasDocument) {
    const query = messages
      .filter((message) => message.role === 'user')
      .slice(-2)
      .map((message) => message.content)
      .join(' ');
    material = await getMaterial(req.user.uid, v.docId(req.body.docId), { query, maxChars: 16_000 });
  }

  const system = buildChatSystem({
    context: material?.context,
    title: material?.title,
    matched: material?.matched ?? false,
    hasDocument,
  });
  const answer = await generateChat({ system, messages });

  res.json({
    answer,
    grounded: hasDocument,
    matched: material?.matched ?? false,
    sources: material ? sectionList(material.selected) : [],
  });
});

router.post('/quiz', async (req, res) => {
  const docId = v.docId(req.body?.docId);
  const topic = v.str(req.body?.topic, 'topic', { optional: true, max: 120 });
  const difficulty = v.oneOf(req.body?.difficulty, 'difficulty', ['easy', 'medium', 'hard'], 'medium');
  const count = v.int(req.body?.count, 'count', { min: 3, max: 20, fallback: 10 });

  const material = await getMaterial(req.user.uid, docId, { query: topic, maxChars: 22_000 });
  const topics = topicScope(material, topic);
  const data = await generateJson(
    buildQuizPrompt({ context: material.context, title: material.title, topic, topics, difficulty, count }),
  );
  res.json({ questions: normalizeQuiz(data, { topics, count }) });
});

router.post('/flashcards', async (req, res) => {
  const docId = v.docId(req.body?.docId);
  const topic = v.str(req.body?.topic, 'topic', { optional: true, max: 120 });
  const count = v.int(req.body?.count, 'count', { min: 5, max: 30, fallback: 12 });

  const material = await getMaterial(req.user.uid, docId, { query: topic, maxChars: 22_000 });
  const topics = topicScope(material, topic);
  const data = await generateJson(
    buildFlashcardsPrompt({ context: material.context, title: material.title, topic, topics, count }),
  );
  res.json({ cards: normalizeFlashcards(data, { topics, count }) });
});

router.post('/mock-test', async (req, res) => {
  const docId = v.docId(req.body?.docId);
  const topic = v.str(req.body?.topic, 'topic', { optional: true, max: 120 });
  const difficulty = v.oneOf(req.body?.difficulty, 'difficulty', ['easy', 'medium', 'hard'], 'medium');
  const format = v.oneOf(req.body?.format, 'format', ['mcq', 'short', 'mixed'], 'mixed');
  const count = v.int(req.body?.count, 'count', { min: 5, max: 30, fallback: 15 });

  const material = await getMaterial(req.user.uid, docId, { query: topic, maxChars: 28_000 });
  const topics = topicScope(material, topic);
  const data = await generateJson(
    buildMockTestPrompt({ context: material.context, title: material.title, topic, topics, difficulty, count, format }),
  );
  res.json({ questions: normalizeMockTest(data, { topics, count, format }) });
});

router.post('/plan', async (req, res) => {
  const mode = v.oneOf(req.body?.mode, 'mode', ['planner', 'exam']);
  const today = v.isoDate(req.body?.today, 'today');
  const examDate = v.isoDate(req.body?.examDate, 'examDate');
  const totalDays = v.daysBetween(today, examDate) + 1;
  if (totalDays < 1 || totalDays > 90) {
    throw new AppError(400, 'BAD_INPUT', 'Choose an exam date between today and 90 days from now.');
  }

  const hoursPerDay = v.number(req.body?.hoursPerDay, 'hoursPerDay', { min: 0.5, max: 16 });
  const topics = v.stringList(req.body?.topics, 'topics');
  if (topics.length === 0) throw new AppError(400, 'BAD_INPUT', 'Add at least one topic to study.');

  const weakTopics = (Array.isArray(req.body?.weakTopics) ? req.body.weakTopics : []).slice(0, 10).map((entry) => ({
    topic: v.str(entry?.topic, 'weakTopics', { max: 120 }),
    accuracy: v.number(entry?.accuracy, 'weakTopics', { min: 0, max: 1 }),
  }));

  const data = await generateJson(
    buildStudyPlanPrompt({
      mode,
      today,
      examDate,
      totalDays,
      subject: v.str(req.body?.subject, 'subject', { max: 120 }),
      topics,
      hoursPerDay,
      level: v.oneOf(req.body?.level, 'level', ['beginner', 'intermediate', 'advanced'], 'intermediate'),
      preferredTime: v.oneOf(req.body?.preferredTime, 'preferredTime', ['morning', 'afternoon', 'evening', 'night'], 'evening'),
      targetScore: v.int(req.body?.targetScore, 'targetScore', { min: 30, max: 100, fallback: 80 }),
      weakTopics,
    }),
  );

  res.json({ days: normalizePlan(data, { totalDays, hoursPerDay }) });
});

router.post('/weak-topics', async (req, res) => {
  const stats = (Array.isArray(req.body?.stats) ? req.body.stats : []).slice(0, 8).map((entry) => ({
    topic: v.str(entry?.topic, 'stats', { max: 120 }),
    correct: v.number(entry?.correct, 'stats', { min: 0, max: 10_000 }),
    total: v.number(entry?.total, 'stats', { min: 1, max: 10_000 }),
  }));
  if (stats.length === 0) throw new AppError(400, 'BAD_INPUT', 'There are no weak topics to analyse yet.');

  let context = '';
  if (req.body?.docId) {
    const material = await getMaterial(req.user.uid, v.docId(req.body.docId), {
      query: stats.map((entry) => entry.topic).join(' '),
      maxChars: 8_000,
    });
    context = material.context;
  }

  const data = await generateJson(buildWeakTopicsPrompt({ stats, context }));
  res.json({ advice: normalizeAdvice(data) });
});

export default router;
