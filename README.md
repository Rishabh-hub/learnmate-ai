# LearnMate AI

**Turn your study material into your personal AI tutor.**

LearnMate AI is a study companion for college students. You upload a PDF of your syllabus, textbook chapter or notes, and LearnMate creates notes, quizzes, flashcards, mock tests and a study plan from that material. It tracks your results, finds your weak topics, and adapts your revision plan.

## Problem statement

Students preparing for university exams work from large PDF syllabi and textbooks. General AI chatbots do not know their syllabus, cannot show where an answer came from, and do not remember what the student keeps getting wrong. Students end up reading everything again, with no clear picture of what to revise.

## Solution

LearnMate works from the student's own document. It splits the text into sections, sends only the relevant sections to the AI, and shows which sections an answer used. Every quiz and mock test result feeds a per-topic accuracy record, which drives weak-topic alerts, plan adaptation and an exam readiness estimate.

## Features

| Area | What it does |
|---|---|
| Upload | PDF validation, in-browser text extraction, chunking, progress display, topic detection |
| Notes | Summary, concepts, definitions, examples, formulas, important points, quick revision, likely questions. Regenerate, copy, save, download as Markdown, print |
| Ask LearnMate | Chat grounded in the document, saved conversations, Markdown answers, honest "no matching section" notice |
| Quiz | MCQs by topic and difficulty, answers hidden until submit, score, explanations, weak topics |
| Flashcards | Generated cards with flip, shuffle, mark difficult or mastered, progress |
| Study planner | AI plan from exam date, hours, level and topics; today, upcoming and completed tasks; adapts to weak topics |
| Exam mode | Countdown, mock-test and final-revision days, readiness estimate, recommended next action |
| Mock test | Timed paper with MCQs and written answers (self-marked against a model answer) |
| Progress | Totals, accuracy, study time, charts, strong and weak topics, Learning Health score, XP, levels, badges |
| Demo mode | Public walkthrough with clearly labelled sample Engineering Chemistry data (no AI, nothing saved) |

## Tech stack

React, Vite, Tailwind CSS, React Router, Recharts, Lucide icons, PDF.js, react-markdown (client). Node.js and Express with Helmet, CORS and express-rate-limit (server). Firebase Authentication and Firestore. Google Gemini API through the server. Vercel for the client, Render for the server.

## Architecture

```
Browser (React)
  |-- Firebase Auth SDK -----------------> Firebase Auth
  |-- PDF.js: extract text, split into ~1,500 character chunks
  |-- Firestore SDK: reads and writes the student's own data (security rules)
  '-- fetch + Firebase ID token ---------> Express API (Render)
                                            |-- verifyToken (Firebase Admin)
                                            |-- rate limits, input validation
                                            |-- load chunks for that user, rank by keywords
                                            |-- prompt modules --> Gemini API
                                            '-- normalise and validate the JSON answer
```

Key decisions:

- **The PDF never leaves the browser.** Only extracted text sections are stored, under the student's own account.
- **The Gemini key lives only on the server.** The browser sends a Firebase login token; the server verifies it and takes the user id from the token, never from the request body.
- **Grounding by retrieval.** The server scores sections by keyword match (rarer words weigh more) and sends the best ones within a character budget. If nothing matches, the answer says so.
- **AI output is never trusted.** Every JSON reply passes through a normaliser that checks shape, option counts, answer indexes and daily time budgets before it reaches the UI.
- **Chunks are packed 20 per Firestore document** to keep read counts low.

## Folder structure

```
learnmate-ai/
  firestore.rules          owner-only access rules
  render.yaml              Render service definition
  client/
    src/
      components/          layout, ui, charts, test player, flashcards, plan board
      context/             auth and toast providers
      demo/                sample data for demo mode only
      hooks/               collections, study data, document selection, session timer
      lib/                 firebase, api, pdf, chunker, dates, notes format
      pages/               one file per route
      services/            Firestore writes (documents, content, progress)
      utils/               scoring, stats, readiness, learning health, xp, badges
    tests/                 logic tests
  server/
    src/
      config/              env validation, Firebase Admin
      middleware/          verifyToken, rate limits, error handler
      prompts/             one module per AI task
      routes/              health and AI routes
      services/            gemini, ranking, documents, schemas, jsonGuard
    test/                  unit tests
  docs/                    presentation pack, acceptance test
```

## Firestore data model

Everything lives under `users/{uid}`:

```
users/{uid}                          profile, xp, level, streak, subjects, preferences
  documents/{docId}                  title, subject, status, pageCount, topics
    chunks/{part-0000}               { part, chunks: [{ index, text, page }] }
  notes, flashcards, quizResults, studyPlans, studySessions, chatSessions, achievements
```

`quizResults` holds both quizzes and mock tests (`kind` is `quiz` or `mock`) with a per-topic breakdown and the full question review.

## Installation

You need Node.js 20 or newer and a Google account.

### 1. Firebase

1. Create a project at https://console.firebase.google.com and add a **Web app**.
2. Authentication, Sign-in method: enable **Email/Password**.
3. Firestore Database: create a database, then open the Rules tab, paste the contents of `firestore.rules`, and publish.
4. Project settings, Service accounts: **Generate new private key**. Keep the JSON file private.

### 2. Gemini

Create an API key at https://aistudio.google.com/apikey and choose a model from https://ai.google.dev/gemini-api/docs/models. Model names change over time, so check the list. `gemini-3.8-flash` is the suggested default. The server deliberately sends no temperature, because Google recommends the default of 1.0 for Gemini 3 models.

### 3. Environment variables

`server/.env` (copy from `server/.env.example`):

| Variable | Value |
|---|---|
| `PORT` | `5000` |
| `CLIENT_ORIGIN` | Frontend URL, for example `http://localhost:5173` (comma-separate several) |
| `GEMINI_API_KEY` | Your AI Studio key |
| `GEMINI_MODEL` | For example `gemini-3.8-flash` |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | From the service account JSON. Keep the quotes and `\n` sequences in the private key |

`client/.env` (copy from `client/.env.example`): the six `VITE_FIREBASE_*` values from Firebase Project settings, and `VITE_API_BASE_URL=http://localhost:5000`. Firebase web config values identify your project and are not secrets.

The server refuses to start and names any missing variable. The client shows a setup screen if Firebase variables are missing.

## Running locally

```
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

Open http://localhost:5173. On the dashboard, expand "Having trouble?" and run the connection check to confirm the server, login and Gemini all work.

## Tests

```
cd server && npm test     # ranking, schemas, validation
cd client && npm test     # chunking, scoring, stats, readiness, plan logic, badges
```

These cover the pure logic. The full user journey in `docs/ACCEPTANCE_TEST.md` must be run by hand against your own Firebase and Gemini accounts.

## Deployment

**Server on Render:** create a Web Service from this repository (or use `render.yaml`), root directory `server`, build `npm install`, start `npm start`, health check `/api/health`. Add the server environment variables. For the private key, paste the value with its `\n` sequences.

**Client on Vercel:** import the repository with root directory `client`. Add the `VITE_*` variables and set `VITE_API_BASE_URL` to your Render URL. `vercel.json` already routes all paths to the app.

**Then:** set `CLIENT_ORIGIN` on Render to your Vercel URL (no trailing slash), and add the Vercel domain under Firebase Authentication, Settings, Authorized domains.

## Why LearnMate AI is different

- **Document-grounded learning.** Answers, notes and questions come from the sections of the student's own PDF, and the chat shows which sections were used. When nothing matches, it says so.
- **Personalisation from results.** Every quiz and mock test updates per-topic accuracy. The most recent attempts count, so improvement shows quickly.
- **Weak-topic detection with next steps.** A topic under 60% on enough questions raises an alert with links to notes, flashcards and a targeted quiz.
- **Exam mode.** A countdown, mock tests, a final revision day, and a readiness estimate that lists exactly which inputs are still missing.
- **Plans that adapt.** The planner re-schedules the remaining days to give weak topics more time, keeping finished tasks.

## Known limitations

- Scanned or image-only PDFs are not supported (no OCR yet).
- Retrieval is keyword-based, not semantic, so unusual phrasing can miss relevant sections. Very long documents are best used topic by topic.
- AI can make mistakes. Content is labelled as AI-written and should be checked against the textbook.
- Written answers in mock tests are marked by the student against a model answer, not by AI.
- Study time from plan tasks assumes the planned time was studied. Page time is capped at one hour and does not detect idle time.
- Learning Health and readiness are app-generated indicators, not validated measures.

## Future improvements

OCR for scanned PDFs, semantic search with embeddings, AI-assisted grading of written answers, spaced repetition scheduling for flashcards, shared study groups, teacher dashboards, offline mode, and support for slides and images.
