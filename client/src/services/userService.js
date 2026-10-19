import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

// Creates users/{uid}. Security rules only allow the owner to write here.
export function createUserProfile(uid, { name, email, photoURL }) {
  return setDoc(doc(db, 'users', uid), {
    name,
    email,
    photoURL: photoURL ?? null,
    createdAt: serverTimestamp(),
    subjects: [],
    preferences: {},
    xp: 0,
    level: 1,
    streak: { current: 0, longest: 0, lastStudyDate: null },
  });
}
