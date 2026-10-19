import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordActivity } from '../services/progressService';

// Logs time spent on a page as a study session when the student leaves it.
// Sessions under 30 seconds are ignored and long ones are capped at an hour (idle time is not tracked).
export function useSessionTimer(activity) {
  const { user } = useAuth();
  const uid = user?.uid;

  useEffect(() => {
    const startedAt = Date.now();
    return () => {
      const minutes = (Date.now() - startedAt) / 60_000;
      if (!uid || minutes < 0.5) return;
      recordActivity(uid, { activity, minutes: Math.min(minutes, 60), xp: Math.min(10, Math.floor(minutes / 3)) }).catch(
        (error) => console.warn('Could not log study session:', error),
      );
    };
  }, [activity, uid]);
}
