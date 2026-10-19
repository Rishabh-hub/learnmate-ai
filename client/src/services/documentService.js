import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const documentsRef = (uid) => collection(db, 'users', uid, 'documents');

export async function createDocument(uid, { title, subject, fileName, sizeBytes }) {
  const ref = await addDoc(documentsRef(uid), {
    title,
    subject,
    fileName,
    sizeBytes,
    status: 'processing',
    pageCount: 0,
    charCount: 0,
    chunkCount: 0,
    topics: [],
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Writes chunk parts in batches and reports progress from 0 to 1.
export async function saveChunkParts(uid, docId, parts, onProgress) {
  const BATCH_SIZE = 10;
  for (let start = 0; start < parts.length; start += BATCH_SIZE) {
    const batch = writeBatch(db);
    for (const part of parts.slice(start, start + BATCH_SIZE)) {
      const id = `part-${String(part.part).padStart(4, '0')}`;
      batch.set(doc(db, 'users', uid, 'documents', docId, 'chunks', id), part);
    }
    await batch.commit();
    onProgress?.(Math.min(1, (start + BATCH_SIZE) / parts.length));
  }
}

export const markReady = (uid, docId, details) =>
  updateDoc(doc(db, 'users', uid, 'documents', docId), { ...details, status: 'ready' });

export const markFailed = (uid, docId) => updateDoc(doc(db, 'users', uid, 'documents', docId), { status: 'failed' });

export const updateTopics = (uid, docId, topics) => updateDoc(doc(db, 'users', uid, 'documents', docId), { topics });

export const addSubject = (uid, subject) => updateDoc(doc(db, 'users', uid), { subjects: arrayUnion(subject) });

async function deleteAll(snapshot) {
  for (let start = 0; start < snapshot.docs.length; start += 400) {
    const batch = writeBatch(db);
    snapshot.docs.slice(start, start + 400).forEach((item) => batch.delete(item.ref));
    await batch.commit();
  }
}

// Removes the document, its text, and the notes and flashcards made from it. Quiz history is kept.
export async function deleteDocument(uid, docId) {
  const docRef = doc(db, 'users', uid, 'documents', docId);
  await deleteAll(await getDocs(collection(docRef, 'chunks')));
  for (const name of ['notes', 'flashcards']) {
    await deleteAll(await getDocs(query(collection(db, 'users', uid, name), where('docId', '==', docId))));
  }
  await deleteDoc(docRef);
}
