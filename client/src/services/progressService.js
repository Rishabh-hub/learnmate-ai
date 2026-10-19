import { addDoc, collection, doc, getDoc, getDocs, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toDateKey } from '../lib/dates';
import { BADGES, statsForBadges } from '../utils/badges';
import { levelFromXp, mockTestXp, nextStreak, quizXp } from '../utils/xp';

// Awards any badges the student has newly earned and returns them.
export async function evaluateBadges(uid, { readiness = null } = {}) {
  const [resultsSnap, userSnap, earnedSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'quizResults')),
    getDoc(doc(db, 'users', uid)),
    getDocs(collection(db, 'users', uid, 'achievements')),
  ]);

  const earned = new Set(earnedSnap.docs.map((item) => item.id));
  const stats = statsForBadges({
    results: resultsSnap.docs.map((item) => item.data()),
    streak: userSnap.data()?.streak,
    readiness,
  });

  const fresh = BADGES.filter((badge) => !earned.has(badge.id) && badge.check(stats));
  await Promise.all(
    fresh.map((badge) =>
      setDoc(doc(db, 'users', uid, 'achievements', badge.id), { badgeId: badge.id, earnedAt: serverTimestamp() }),
    ),
  );
  return fresh;
}

// Logs study time (if any), adds XP, and keeps the streak and level up to date.
export async function recordActivity(uid, { activity, minutes = 0, topic = null, docId = null, xp = 0, skipBadges = false }) {
  const today = toDateKey();

  if (minutes > 0) {
    await addDoc(collection(db, 'users', uid, 'studySessions'), {
      date: today,
      minutes: Math.round(minutes * 10) / 10,
      activity,
      topic,
      docId,
      createdAt: serverTimestamp(),
    });
  }

  let streakChanged = false;
  await runTransaction(db, async (transaction) => {
    const userRef = doc(db, 'users', uid);
    const snapshot = await transaction.get(userRef);
    if (!snapshot.exists()) return;

    const data = snapshot.data();
    const streak = nextStreak(data.streak, today);
    const totalXp = (data.xp ?? 0) + xp;
    streakChanged = streak.lastStudyDate !== data.streak?.lastStudyDate;
    transaction.update(userRef, { xp: totalXp, level: levelFromXp(totalXp), streak });
  });

  return streakChanged && !skipBadges ? evaluateBadges(uid) : [];
}

// Saves a finished quiz or mock test, then awards XP and badges. Returns newly earned badges.
export async function saveTestResult(uid, { kind, docId, docTitle, topic, difficulty, timeSeconds, result }) {
  await addDoc(collection(db, 'users', uid, 'quizResults'), {
    kind,
    docId,
    docTitle,
    topic: topic || 'Whole document',
    difficulty,
    score: result.score,
    totalMarks: result.totalMarks,
    percentage: result.percentage,
    correctCount: result.correctCount,
    attempted: result.attempted,
    questionCount: result.questionCount,
    timeSeconds,
    topicBreakdown: result.topicBreakdown,
    items: result.items,
    takenAt: serverTimestamp(),
  });

  await recordActivity(uid, {
    activity: kind,
    minutes: Math.max(1, timeSeconds / 60),
    topic: topic || null,
    docId,
    xp: kind === 'mock' ? mockTestXp(result.percentage) : quizXp(result.percentage),
    skipBadges: true,
  });
  return evaluateBadges(uid);
}
