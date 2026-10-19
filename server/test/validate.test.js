import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as v from '../src/utils/validate.js';

test('docId accepts Firestore ids and rejects path tricks', () => {
  assert.equal(v.docId('Ab3dEf6hIj9lMn2pQr5T'), 'Ab3dEf6hIj9lMn2pQr5T');
  assert.throws(() => v.docId('../other/user'));
  assert.throws(() => v.docId(''));
});

test('int enforces range and applies fallback', () => {
  assert.equal(v.int(undefined, 'n', { min: 1, max: 5, fallback: 3 }), 3);
  assert.throws(() => v.int(9, 'n', { min: 1, max: 5 }));
});

test('oneOf rejects unknown values', () => {
  assert.throws(() => v.oneOf('extreme', 'difficulty', ['easy', 'hard']));
});

test('daysBetween counts calendar days', () => {
  assert.equal(v.daysBetween('2026-10-16', '2026-10-28'), 12);
});

test('str trims and enforces length', () => {
  assert.equal(v.str('  hi  ', 'x'), 'hi');
  assert.throws(() => v.str('a'.repeat(300), 'x'));
});
