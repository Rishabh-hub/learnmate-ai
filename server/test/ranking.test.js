import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatContext, selectChunks, spreadChunks, tokenize } from '../src/services/ranking.js';

const chunks = [
  { index: 0, page: 1, text: 'Hardness of water is caused by calcium and magnesium salts dissolved in it.' },
  { index: 1, page: 2, text: 'Corrosion is the gradual destruction of metals by chemical reaction with the environment.' },
  { index: 2, page: 3, text: 'Polymers are large molecules made of repeating monomer units joined together.' },
  { index: 3, page: 4, text: 'Calorific value of a fuel is the heat released on complete combustion of a unit mass.' },
];

test('tokenize drops stopwords and short words', () => {
  assert.deepEqual(tokenize('Explain the corrosion of iron in AI'), ['corrosion', 'iron']);
});

test('selectChunks finds the relevant chunk and reports a match', () => {
  const { selected, matched } = selectChunks(chunks, { query: 'what causes corrosion of metals' });
  assert.equal(matched, true);
  assert.equal(selected[0].index, 1);
});

test('selectChunks reports no match when the query is unrelated', () => {
  const { selected, matched } = selectChunks(chunks, { query: 'quantum entanglement photon' });
  assert.equal(matched, false);
  assert.ok(selected.length > 0);
});

test('selectChunks respects the character budget and keeps document order', () => {
  const { selected } = selectChunks(chunks, { query: 'water polymers fuel', maxChars: 170 });
  const indexes = selected.map((chunk) => chunk.index);
  assert.deepEqual(indexes, [...indexes].sort((a, b) => a - b));
  assert.ok(selected.reduce((sum, chunk) => sum + chunk.text.length, 0) <= 260);
});

test('spreadChunks samples evenly across a long document', () => {
  const many = Array.from({ length: 100 }, (_, index) => ({ index, text: 'x'.repeat(100) }));
  const picked = spreadChunks(many, 1000);
  assert.equal(picked.length, 10);
  assert.equal(picked[0].index, 0);
  assert.ok(picked.at(-1).index >= 80);
});

test('formatContext labels sections and pages', () => {
  assert.match(formatContext([chunks[0]]), /^\[Section 1, page 1\]/);
});
