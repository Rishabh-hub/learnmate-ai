import { GROUNDING_RULES, materialBlock } from './grounding.js';

export function buildTopicsPrompt({ context, title }) {
  return {
    system: `You are LearnMate AI, a study assistant. ${GROUNDING_RULES}`,
    prompt: `${materialBlock(context)}

List the main chapters or topics in "${title}" that a student would study and be examined on.
- Return between 5 and 15 topics.
- Use short names (2 to 6 words), as they would appear in a syllabus.
- Order them as they appear in the material.

Return JSON: {"topics": [string]}`,
  };
}
