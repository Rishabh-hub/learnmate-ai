import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';

const col = (uid, name) => collection(db, 'users', uid, name);
const ref = (uid, name, id) => doc(db, 'users', uid, name, id);

// Notes
export const saveNote = (uid, { docId, docTitle, topic, notes }) =>
  addDoc(col(uid, 'notes'), { docId, docTitle, topic, ...notes, createdAt: serverTimestamp() });
export const deleteNote = (uid, id) => deleteDoc(ref(uid, 'notes', id));

// Flashcards
export async function saveFlashcards(uid, { docId, docTitle, cards }) {
  const batch = writeBatch(db);
  cards.forEach((card) => {
    batch.set(doc(col(uid, 'flashcards')), { docId, docTitle, ...card, status: 'new', createdAt: serverTimestamp() });
  });
  await batch.commit();
}
export const setFlashcardStatus = (uid, id, status) => updateDoc(ref(uid, 'flashcards', id), { status });

// Study plans (planner and exam mode)
export const createPlan = (uid, plan) => addDoc(col(uid, 'studyPlans'), { ...plan, createdAt: serverTimestamp() });
export const updatePlanTasks = (uid, id, tasks) => updateDoc(ref(uid, 'studyPlans', id), { tasks });
export const deletePlan = (uid, id) => deleteDoc(ref(uid, 'studyPlans', id));

// Chat sessions
export async function saveChatSession(uid, sessionId, data) {
  if (sessionId) {
    await setDoc(ref(uid, 'chatSessions', sessionId), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return sessionId;
  }
  const created = await addDoc(col(uid, 'chatSessions'), { ...data, updatedAt: serverTimestamp() });
  return created.id;
}
export const deleteChatSession = (uid, id) => deleteDoc(ref(uid, 'chatSessions', id));
