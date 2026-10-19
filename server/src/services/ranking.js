// Chooses which parts of a document to send to the AI. No external services, so it is easy to test.

const STOPWORDS = new Set(
  `the and for are but not you all any can had her was one our out has have this that with from they will would there their
   what about which when where who how why into than then them these those been being were your its also more some such
   only over very just give make explain describe topic tell simple language example please like need want`.split(/\s+/),
);

export function tokenize(text) {
  return (String(text).toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
    (word) => word.length >= 3 && !STOPWORDS.has(word),
  );
}

// Picks evenly spaced chunks so the whole document is represented within the character budget.
export function spreadChunks(chunks, maxChars) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.text.length, 0);
  if (total <= maxChars) return chunks;

  const average = total / chunks.length;
  const count = Math.max(1, Math.floor(maxChars / average));
  const picked = [];
  for (let k = 0; k < count; k += 1) picked.push(chunks[Math.floor((k * chunks.length) / count)]);
  return picked;
}

// Returns the chunks most relevant to the query (keyword scoring with rarer words weighted higher).
// matched is false when nothing in the document matched the query, so callers can say so honestly.
export function selectChunks(chunks, { query = '', maxChars = 24_000 } = {}) {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return { selected: spreadChunks(chunks, maxChars), matched: false };

  const tokenized = chunks.map((chunk) => tokenize(chunk.text));
  const documentFrequency = new Map();
  for (const term of terms) {
    documentFrequency.set(term, tokenized.filter((tokens) => tokens.includes(term)).length);
  }

  const scored = chunks
    .map((chunk, i) => {
      const counts = new Map();
      for (const token of tokenized[i]) counts.set(token, (counts.get(token) ?? 0) + 1);
      let score = 0;
      for (const term of terms) {
        const frequency = counts.get(term) ?? 0;
        if (frequency > 0) {
          score += (1 + Math.log(frequency)) * Math.log(1 + chunks.length / (1 + documentFrequency.get(term)));
        }
      }
      return { chunk, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return { selected: spreadChunks(chunks, maxChars), matched: false };

  const selected = [];
  let used = 0;
  for (const { chunk } of scored) {
    if (used + chunk.text.length > maxChars && selected.length > 0) break;
    selected.push(chunk);
    used += chunk.text.length;
  }
  selected.sort((a, b) => a.index - b.index);
  return { selected, matched: true };
}

export function formatContext(chunks) {
  return chunks
    .map((chunk) => `[Section ${chunk.index + 1}${chunk.page ? `, page ${chunk.page}` : ''}]\n${chunk.text}`)
    .join('\n\n');
}
