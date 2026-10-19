import { GROUNDING_RULES, materialBlock, scopeLine, topicChoices } from './grounding.js';

export function buildFlashcardsPrompt({ context, title, topic, topics, count }) {
  return {
    system: `You are LearnMate AI, a tutor who writes effective revision flashcards. ${GROUNDING_RULES}`,
    prompt: `${materialBlock(context)}

Create exactly ${count} flashcards ${scopeLine({ topic, title })}.

- "front" is one clear question or a single concept to recall.
- "back" is a short, accurate answer or explanation (1 to 3 sentences).
- Each card tests one idea. Do not repeat ideas.
- "topic" must be one of: ${topicChoices(topics)}. Choose the closest match.

Return JSON: {"cards": [{"front": string, "back": string, "topic": string}]}`,
  };
}
