// Turns generated notes into Markdown for copying and downloading.
export function notesToMarkdown(notes, title) {
  const lines = [`# ${title}`, '', '## Summary', notes.summary, ''];
  const { concepts, definitions, examples, formulas, importantPoints } = notes.detailed;

  const section = (heading, items) => {
    if (items.length > 0) lines.push(`### ${heading}`, ...items, '');
  };

  lines.push('## Detailed notes', '');
  section('Concepts', concepts.map((item) => `- ${item}`));
  section('Definitions', definitions.map((item) => `- **${item.term}:** ${item.meaning}`));
  section('Examples', examples.map((item) => `- ${item}`));
  section('Formulas', formulas.map((item) => `- \`${item}\``));
  section('Important points', importantPoints.map((item) => `- ${item}`));

  if (notes.quickRevision.length > 0) lines.push('## Quick revision', ...notes.quickRevision.map((item) => `- ${item}`), '');
  if (notes.importantQuestions.length > 0) {
    lines.push('## Important questions', ...notes.importantQuestions.map((item, i) => `${i + 1}. ${item}`), '');
  }
  return lines.join('\n');
}
