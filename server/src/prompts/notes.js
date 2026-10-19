import { GROUNDING_RULES, materialBlock, scopeLine } from './grounding.js';
import { SUMMARY_SPEC } from './summary.js';

export function buildNotesPrompt({ context, title, topic }) {
  return {
    system: `You are LearnMate AI, an expert tutor who writes exam-focused study notes. ${GROUNDING_RULES}`,
    prompt: `${materialBlock(context)}

Create concise study notes ${scopeLine({ topic, title })}.
Keep the response focused: about 600–1,000 words maximum. Include 4–6 concepts, at most 5 definitions, up to 3 examples, 4–6 important points, 5 quick-revision points, and 5 likely exam questions. Avoid repetition and include only formulas that are clearly present in the source material.

Return JSON with exactly this shape:
{
  ${SUMMARY_SPEC}
  "detailed": {
    "concepts": [string],          // key ideas, each explained in 1 to 3 sentences
    "definitions": [{"term": string, "meaning": string}],
    "examples": [string],          // only examples found in or directly supported by the material
    "formulas": [string],          // only formulas found in the material, with what each symbol means; use [] if none
    "importantPoints": [string]
  },
  "quickRevision": [string],       // 5 to 8 one-line points for last-minute revision
  "importantQuestions": [string]   // 5 to 8 likely exam questions, mixing short and long answer
}`,
  };
}
