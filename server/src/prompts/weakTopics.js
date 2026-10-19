import { GROUNDING_RULES, materialBlock } from './grounding.js';

export function buildWeakTopicsPrompt({ stats, context }) {
  const lines = stats.map((entry) => `- ${entry.topic}: ${entry.correct} of ${entry.total} correct`).join('\n');

  return {
    system:
      'You are LearnMate AI, a study coach. You give specific, practical revision advice. Reply only with the JSON requested.',
    prompt: `A student scored poorly on these topics in recent quizzes:
${lines}

${context ? `${materialBlock(context, 'RELATED STUDY MATERIAL')}\n\n${GROUNDING_RULES}\n\n` : ''}For each topic, write advice.
- "reason": one sentence on what the low score likely means (do not claim certainty).
- "actions": 2 to 4 concrete steps, such as reviewing specific notes, making flashcards, or taking a short targeted quiz.
- "minutes": suggested revision time today.

Return JSON: {"advice": [{"topic": string, "reason": string, "actions": [string], "minutes": number}]}`,
  };
}
