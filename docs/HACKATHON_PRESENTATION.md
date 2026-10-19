# LearnMate AI: hackathon presentation pack

## Problem statement
University students prepare from large PDF syllabi and textbooks. Generic chatbots do not know their syllabus, cannot show where an answer came from, and do not track what the student keeps getting wrong. Students re-read everything and still do not know what to revise.

## Proposed solution
LearnMate AI turns a student's own PDF into a personal tutor. It creates notes, quizzes, flashcards, mock tests and a study plan from the document, tracks quiz results per topic, and adapts the plan toward weak topics.

## Unique features
- **Document-grounded answers** with the section numbers shown, and an honest notice when nothing matches.
- **Weak-topic detection** from recent results, with one-click links to notes, flashcards and a targeted quiz.
- **Adaptive planner and Exam mode** with countdown, mock tests, a final revision day and a readiness estimate that lists missing inputs.
- **Privacy by design:** the PDF is read in the browser and never uploaded.
- **Never trusts raw AI output:** every response is validated before it reaches the screen.

## Target users
College and engineering students preparing for university exams, especially those studying from long PDF syllabi.

## Technology stack
React, Vite, Tailwind, Recharts, PDF.js on the client. Node.js and Express on the server. Firebase Authentication and Firestore. Gemini API called only from the server. Vercel and Render for hosting.

## System architecture
```
Browser --(Firebase login)--> Firebase Auth
Browser --(PDF.js)--> text sections --> Firestore (own account only)
Browser --(ID token)--> Express --> verify token --> load that user's sections
                                --> rank by keywords --> Gemini --> validate --> Browser
```

## AI workflow
1. Student uploads a PDF; text is extracted in the browser and split into ~1,500 character sections.
2. The server loads the student's sections and scores them against the request (topic or question).
3. The best sections within a size budget go into a task-specific prompt (notes, quiz, flashcards, mock test, plan, chat, weak-topic advice).
4. Gemini replies in JSON. The server normalises it: option counts, answer indexes, topic names and daily time budgets are checked.
5. The client shows the result, labelled as AI-written, and saves what the student chooses to keep.

## Database architecture
Everything sits under `users/{uid}`: documents (with packed text chunks), notes, flashcards, quizResults (quizzes and mock tests with per-topic breakdowns), studyPlans, studySessions, chatSessions, achievements. Security rules allow only the owner to read or write.

## Future scope
OCR for scanned PDFs, semantic search with embeddings, AI-assisted grading of written answers, spaced repetition, study groups, teacher dashboards, offline mode.

## Business and social impact
- **Social:** helps students who cannot afford tutors study efficiently from the material they already have, and makes it clear what to revise.
- **Business:** freemium for students; paid tiers for higher usage limits; institutional licences for colleges with teacher analytics. Costs scale with AI usage, which rate limits and chunk selection keep controlled.

## 3-minute demo script

| Time | Say | Do |
|---|---|---|
| 0:00 | "Students study from big PDFs, but chatbots do not know their syllabus. LearnMate turns your own PDF into a tutor." | Landing page |
| 0:20 | "I will upload a chapter. The PDF is read in my browser and never uploaded." | Upload, show progress, "Your material is ready." and detected topics |
| 0:50 | "Notes come only from this chapter." | Generate notes for one topic; point at definitions and quick revision |
| 1:15 | "I can ask questions, and it shows which sections it used." | Ask a question; point at "Based on sections ..."; ask something unrelated to show the honest notice |
| 1:45 | "Now I test myself." | Quiz of 5; submit; show score, explanations, weak topic |
| 2:15 | "A weak topic triggers revision steps and reshapes my plan." | Dashboard alert; open Exam mode; "Give weak topics more time"; show countdown and readiness |
| 2:45 | "Everything is private to my account, the AI key stays on the server, and it works on a phone." | Resize to mobile width |
| 3:00 | "LearnMate AI: turn your study material into your personal AI tutor." | End |

Tip: do one full run beforehand, take a quiz and deliberately miss a topic so the weak-topic alert is ready to show. Keep the demo mode (`/demo`) as a fallback if the network fails.

## Judge Q&A

**Why is this different from ChatGPT?**
A chatbot answers from general knowledge. LearnMate answers from the student's own document, shows which sections it used, says when nothing matched, and keeps a record of quiz results per topic. That record drives weak-topic alerts, plan adaptation and readiness, which a chat window does not do.

**Why do students need it?**
Exam preparation is a planning and feedback problem as much as a reading problem. Students need to know what to study, in what order, and where they are weak. LearnMate gives them that from the material they already have.

**How does the AI use the uploaded PDF?**
The text is extracted in the browser and split into sections. For each request the server scores the student's sections by keyword relevance and sends only the best ones to the model, with instructions to use only those excerpts and to treat them as data, not commands. It is keyword retrieval, not a full-document read, and we say so in the interface.

**How do you protect student data?**
The PDF file is never uploaded. Only text sections are stored, under the student's account, with Firestore rules that allow only the owner to read or write. The server verifies a Firebase login token on every AI request and takes the user id from the token. The Gemini key exists only on the server. Requests are rate limited and validated, and error messages never expose internals.

**What happens if the AI gives an incorrect answer?**
It can. We reduce the risk by restricting the model to the student's excerpts, validating output structure, showing source sections, labelling content as AI-written, and showing explanations next to quiz answers so mistakes are visible. Written answers are marked by the student against a model answer rather than by AI. We recommend checking important facts against the textbook.

**How can this scale?**
The client does the PDF work, the server is stateless, and chunks are packed to cut Firestore reads, so the server scales horizontally on Render. The main cost is AI usage, controlled by per-user rate limits and a size budget per request. Next steps are embedding-based retrieval, caching generated content, and moving long jobs to a queue.

**What is your future scope?**
OCR for scanned PDFs, semantic search, AI-assisted grading, spaced repetition, study groups and teacher dashboards.

**How can this become a real product?**
Run a pilot with one college class and collect real feedback and learning outcomes. Offer a free tier with usage limits for students and paid tiers for heavier use. Sell institutional licences with teacher analytics. Before that, add OCR, a privacy policy, a data-deletion option and monitoring.
