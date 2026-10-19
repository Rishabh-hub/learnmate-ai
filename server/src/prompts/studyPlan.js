const LEVEL_NOTES = {
  beginner: 'The student is a beginner, so spend more time on first-pass study and include more revision.',
  intermediate: 'The student has moderate preparation, so balance study with practice.',
  advanced: 'The student is well prepared, so focus on practice, weak spots, and revision.',
};

export function buildStudyPlanPrompt({
  mode,
  today,
  examDate,
  totalDays,
  subject,
  topics,
  hoursPerDay,
  level,
  preferredTime,
  targetScore,
  weakTopics,
}) {
  const weakLines = weakTopics.length
    ? weakTopics.map((entry) => `- ${entry.topic}: ${Math.round(entry.accuracy * 100)}% quiz accuracy`).join('\n')
    : 'No quiz data yet.';

  const modeRules =
    mode === 'exam'
      ? `This is an intensive exam preparation plan.
- Include at least one "mock-test" task in the final third of the plan (two if there are more than 10 days).
- Make the last day a "final-revision" day with light, quick review only.
- Revisit weak topics more than once.`
      : `This is a steady study plan.
- Each topic gets a "study" task, followed by a "quiz" or "flashcards" task on a later slot or day.
- Leave the last day for "revision".`;

  return {
    system:
      'You are LearnMate AI, a study coach. You build realistic day-by-day study plans that respect the time the student has. Reply only with the JSON requested.',
    prompt: `Create a study plan.

Subject: ${subject}
Today: ${today}
Exam date: ${examDate}
Number of days available (day 1 is today): ${totalDays}
Study time per day: ${hoursPerDay} hours (${Math.round(hoursPerDay * 60)} minutes maximum per day)
Preferred study time: ${preferredTime}
Target score: ${targetScore}%
${LEVEL_NOTES[level]}

Topics to cover:
${topics.map((name) => `- ${name}`).join('\n')}

Recent quiz performance (weak topics need more time, listed first when below 60%):
${weakLines}

${modeRules}

Rules:
- Task "type" must be one of: study, quiz, flashcards, revision, mock-test, final-revision.
- Each task has a short title, a "topic" taken from the topic list above (use "General" for mixed tasks), and "minutes" (multiple of 5, at least 10).
- Total minutes in a day must not exceed the daily maximum.
- Use day numbers 1 to ${totalDays}. Do not write calendar dates.
- Cover every topic at least once.

Return JSON: {"days": [{"day": 1, "tasks": [{"title": string, "topic": string, "type": string, "minutes": number}]}]}`,
  };
}
