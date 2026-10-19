export const CHUNK_SIZE = 1500;
export const PART_SIZE = 20;

// Splits extracted PDF pages into chunks of roughly CHUNK_SIZE characters, breaking at sentence ends.
// Each chunk remembers the page it starts on so answers can point back to the source.
export function chunkPages(pages, size = CHUNK_SIZE) {
  const chunks = [];
  let buffer = '';
  let bufferPage = null;

  const flush = () => {
    const text = buffer.trim();
    if (text) chunks.push({ index: chunks.length, text, page: bufferPage });
    buffer = '';
    bufferPage = null;
  };

  for (const { page, text } of pages) {
    const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?:])\s+/);
    for (let sentence of sentences) {
      if (!sentence) continue;

      // A single very long run of text with no sentence ends is cut into fixed pieces.
      while (sentence.length > size) {
        if (buffer) flush();
        bufferPage = page;
        buffer = sentence.slice(0, size);
        flush();
        sentence = sentence.slice(size);
      }

      if (buffer.length + sentence.length + 1 > size) flush();
      if (!buffer) bufferPage = page;
      buffer += (buffer ? ' ' : '') + sentence;
    }
  }
  flush();
  return chunks;
}

// Firestore stores several chunks per document to keep read counts low.
export function groupIntoParts(chunks, partSize = PART_SIZE) {
  const parts = [];
  for (let start = 0; start < chunks.length; start += partSize) {
    parts.push({ part: parts.length, chunks: chunks.slice(start, start + partSize) });
  }
  return parts;
}
