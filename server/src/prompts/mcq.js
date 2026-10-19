import { GROUNDING_RULES, materialBlock, scopeLine, topicChoices } from './grounding.js';

const DIFFICULTY_GUIDE = {
  easy: 'direct recall of definitions and basic facts',
  medium: 'understanding and application of concepts',
  hard: 'multi-step reasoning, comparisons, and applying ideas to new situations',
};

export function buildQuizPrompt({ context, title, topic, topics, difficulty, count }) {
  return {
    system: `You are LearnMate AI, an examiner who writes fair multiple-choice questions for college students. ${GROUNDING_RULES}`,
    prompt: `${materialBlock(context)}

Write exactly ${count} multiple-choice questions ${scopeLine({ topic, title })}.
Difficulty: ${difficulty} (${DIFFICULTY_GUIDE[difficulty]}).

- Each question has exactly 4 options and exactly one correct answer.
- Wrong options must be plausible, not obviously wrong.
- Vary the position of the correct answer.
- "explanation" says why the correct answer is right, in 1 to 2 sentences.
- "topic" must be one of: ${topicChoices(topics)}. Choose the closest match.

Return JSON:
{"questions": [{"question": string, "options": [string, string, string, string], "correctIndex": 0, "explanation": string, "topic": string}]}`,
  };
}
