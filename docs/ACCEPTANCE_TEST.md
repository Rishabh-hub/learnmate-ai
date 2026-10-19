# Acceptance test

Run this by hand with your own Firebase project and Gemini key, using a text-based PDF of 10 or more pages. Tick each step and note anything that fails.

| # | Step | You should see |
|---|---|---|
| 1 | Open the site | Landing page with "Get started" and "Try the demo" |
| 2 | Create an account | Signup form validates; success lands on the dashboard; a `users/{uid}` document exists |
| 3 | Log out, then log in | Dashboard opens; wrong password shows "Email or password is incorrect." |
| 4 | Open the dashboard | Greeting, zero stats, "No study material yet" panel |
| 5 | Upload a PDF | File name and size shown; non-PDF and oversize files are rejected with a message |
| 6 | Process the PDF | "Processing your study material..." with progress, then "Your material is ready." Topics appear in the documents list |
| 7 | Generate notes | Summary, concepts, definitions, quick revision and questions appear; Copy, Save, Download and Print work |
| 8 | Ask a question in Ask LearnMate | An answer with a "Based on sections ..." line; an unrelated question shows the "No section clearly matched" notice |
| 9 | Generate a quiz | Question count matches your choice; each question has 4 options; no answers shown |
| 10 | Complete the quiz | Submit works with unanswered questions allowed |
| 11 | View the score | Score, accuracy, time, explanations, topics to revise; result appears in Progress |
| 12 | Generate flashcards | Cards flip; shuffle, difficult and mastered work; the mastered counter updates |
| 13 | Create a study plan | Dated tasks with minutes within your daily hours; ticking a task updates the percentage |
| 14 | Open Exam mode | Countdown, readiness (or "Not enough data yet"), mock test and final revision tasks |
| 15 | View progress | Charts, Learning Health, badges ("First Quiz" earned) |
| 16 | Log out | Redirected to login; `/dashboard` redirects to login |
| 17 | Log in again | Same account opens |
| 18 | Check your data | Documents, notes, flashcards, plan, quiz results and XP are all still there |

Extra checks worth doing before a demo:

- Finish a quiz with low scores on one topic; the dashboard shows "needs revision" with three links.
- Press "Give weak topics more time" on a plan and confirm finished tasks are kept.
- Stop the server and press any generate button; you get a readable network message, not a blank screen.
- Open the app on a phone-width window; the menu becomes a drawer and charts fit the screen.
- Sign in as a second account and confirm it cannot see the first account's documents.
