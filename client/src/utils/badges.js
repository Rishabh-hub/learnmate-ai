export const BADGES = [
  { id: 'first-quiz', name: 'First Quiz', description: 'Finish your first quiz.', check: (s) => s.quizCount >= 1 },
  { id: 'first-mock', name: 'Mock Test Finisher', description: 'Finish your first mock test.', check: (s) => s.mockCount >= 1 },
  { id: 'streak-7', name: '7-Day Streak', description: 'Study on 7 days in a row.', check: (s) => s.longestStreak >= 7 },
  { id: 'questions-100', name: '100 Questions Solved', description: 'Attempt 100 questions in total.', check: (s) => s.questionsSolved >= 100 },
  {
    id: 'chapter-master',
    name: 'Chapter Master',
    description: 'Score 90% or more on a quiz of at least 5 questions.',
    check: (s) => s.bestQuizPercent >= 90,
  },
  { id: 'exam-ready', name: 'Exam Ready', description: 'Reach 80% readiness in Exam Mode.', check: (s) => (s.readiness ?? 0) >= 80 },
];

export function statsForBadges({ results, streak, readiness = null }) {
  const quizzes = results.filter((r) => r.kind === 'quiz');
  return {
    quizCount: quizzes.length,
    mockCount: results.filter((r) => r.kind === 'mock').length,
    questionsSolved: results.reduce((sum, r) => sum + (r.attempted ?? 0), 0),
    bestQuizPercent: Math.max(0, ...quizzes.filter((r) => (r.questionCount ?? 0) >= 5).map((r) => r.percentage ?? 0)),
    longestStreak: streak?.longest ?? 0,
    readiness,
  };
}
