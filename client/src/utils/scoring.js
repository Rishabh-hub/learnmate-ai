// Turns a finished test into a result. Multiple-choice answers are marked automatically.
// Short answers are marked by the student against the model answer (selfMarks: 1, 0.5, or 0).

export function buildResult(questions, answers, selfMarks = {}) {
  const items = questions.map((question, i) => {
    const marks = question.marks ?? 1;
    const base = { index: i, type: question.type ?? 'mcq', question: question.question, topic: question.topic || 'General', marks };

    if (base.type === 'short') {
      const mark = selfMarks[i];
      const answered = Boolean(answers[i]?.trim());
      return {
        ...base,
        answer: answers[i] ?? '',
        answered,
        modelAnswer: question.modelAnswer ?? '',
        keyPoints: question.keyPoints ?? [],
        earned: (mark ?? 0) * marks,
        status: mark === 1 ? 'correct' : mark === 0.5 ? 'partial' : 'incorrect',
      };
    }

    const selected = answers[i];
    const correct = selected === question.correctIndex;
    return {
      ...base,
      options: question.options,
      correctIndex: question.correctIndex,
      explanation: question.explanation ?? '',
      answer: selected ?? null,
      answered: selected != null,
      earned: correct ? marks : 0,
      status: selected == null ? 'skipped' : correct ? 'correct' : 'incorrect',
    };
  });

  const totalMarks = items.reduce((sum, item) => sum + item.marks, 0);
  const score = items.reduce((sum, item) => sum + item.earned, 0);
  const attempted = items.filter((item) => item.answered).length;
  const correctCount = items.filter((item) => item.status === 'correct').length;

  const byTopic = new Map();
  for (const item of items) {
    const entry = byTopic.get(item.topic) ?? { topic: item.topic, earned: 0, total: 0 };
    entry.earned += item.earned;
    entry.total += item.marks;
    byTopic.set(item.topic, entry);
  }

  return {
    items,
    score,
    totalMarks,
    percentage: totalMarks ? Math.round((score / totalMarks) * 100) : 0,
    attempted,
    correctCount,
    questionCount: items.length,
    accuracy: attempted ? Math.round((correctCount / attempted) * 100) : 0,
    topicBreakdown: [...byTopic.values()],
  };
}

export function weakTopicsFromBreakdown(breakdown, threshold = 0.6) {
  return breakdown
    .filter((entry) => entry.total > 0 && entry.earned / entry.total < threshold)
    .map((entry) => ({ topic: entry.topic, percentage: Math.round((entry.earned / entry.total) * 100) }))
    .sort((a, b) => a.percentage - b.percentage);
}
