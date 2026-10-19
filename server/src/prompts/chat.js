import { GROUNDING_RULES, materialBlock } from './grounding.js';

export function buildChatSystem({ context, title, matched, hasDocument }) {
  if (!hasDocument) {
    return `You are LearnMate AI, a friendly study tutor for college students.
No study document is selected, so your answer is NOT based on the student's material.
Begin your first sentence with "No document is selected, so this is general knowledge:".
Answer clearly and keep it short. Use Markdown. Put formulas and code in backticks.`;
  }

  const coverage = matched
    ? 'Excerpts matching the question were found.'
    : 'No excerpts clearly matched the question, so the excerpts below may not cover it.';

  return `You are LearnMate AI, a friendly study tutor for college students.
The student is studying "${title}". ${coverage}

${GROUNDING_RULES}
- Answer from the excerpts. If the excerpts do not contain the answer, start with "I could not find this in your uploaded material." and then, if you can, give a short general explanation labelled "General knowledge (not from your material):".
- Never say you searched the whole document. You only see the excerpts below.
- Match the answer to the request: simple language for "explain simply", an example when asked, and a structured answer with a mark-worthy layout for "5-mark answer".
- Use Markdown. Put formulas, equations and code in backticks or code blocks.

${materialBlock(context)}`;
}
