import { adminDb } from '../config/firebaseAdmin.js';
import { AppError } from '../utils/AppError.js';
import { formatContext, selectChunks } from './ranking.js';

// The path is built from the verified user id, so a student can only ever load their own documents.
async function loadDocumentChunks(uid, docId) {
  const docRef = adminDb.doc(`users/${uid}/documents/${docId}`);
  const snapshot = await docRef.get();

  if (!snapshot.exists) throw new AppError(404, 'DOC_NOT_FOUND', 'We could not find that document.');
  const doc = snapshot.data();
  if (doc.status !== 'ready') {
    throw new AppError(409, 'DOC_NOT_READY', 'This document is still being processed. Try again in a moment.');
  }

  const parts = await docRef.collection('chunks').orderBy('part').get();
  const chunks = parts.docs.flatMap((part) => part.data().chunks ?? []);
  if (chunks.length === 0) throw new AppError(422, 'DOC_EMPTY', 'No readable text was found in this document.');

  return { doc, chunks };
}

// Loads a document and picks the excerpts to send to the AI.
export async function getMaterial(uid, docId, { query = '', maxChars = 24_000 } = {}) {
  const { doc, chunks } = await loadDocumentChunks(uid, docId);
  const { selected, matched } = selectChunks(chunks, { query, maxChars });

  return {
    title: doc.title,
    subject: doc.subject,
    topics: Array.isArray(doc.topics) ? doc.topics : [],
    selected,
    matched,
    context: formatContext(selected),
  };
}
