import { GROUNDING_RULES, materialBlock, scopeLine, topicChoices } from './grounding.js';

const FORMAT_RULES = {
  mcq: 'Write only multiple-choice questions.',
  short: 'Write only short-answer questions.',
  mixed: 'Write a mix: about 60% multiple-choice and 40% short-answer questions.',
};

export function buildMockTestPrompt({ context, title, topic, topics, difficulty, count, format }) {
  return {
    system: `You are LearnMate AI, an examiner preparing a university-style exam paper. ${GROUNDING_RULES}`,
    prompt: `${materialBlock(context)}

Write an exam paper of exactly ${count} questions ${scopeLine({ topic, title })}.
Difficulty: ${difficulty}. ${FORMAT_RULES[format]}
Spread the questions across different topics in the material.

Multiple-choice question: {"type": "mcq", "question": string, "options": [4 strings], "correctIndex": 0, "explanation": string, "topic": string}
Short-answer question: {"type": "short", "question": string, "modelAnswer": string (3 to 5 sentences), "keyPoints": [string] (2 to 4 points a marker looks for), "marks": 2 to 5, "topic": string}

"topic" must be one of: ${topicChoices(topics)}.

Return JSON: {"questions": [ ...questions in the shapes above... ]}`,
  };
}
