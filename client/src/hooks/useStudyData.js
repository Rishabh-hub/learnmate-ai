import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { toDateKey } from '../lib/dates';
import { computeLearningHealth } from '../utils/learningHealth';
import { averagePercentage, computeTopicStats, effectiveStreak, overallAccuracy, questionsAttempted, strongTopics, totalMinutes, weakTopics } from '../utils/stats';
import { useCollection } from './useCollection';

// Everything the dashboard and progress pages need, computed from the student's real records.
export function useStudyData() {
  const { profile } = useAuth();
  const documents = useCollection('documents', { orderField: 'createdAt' });
  const results = useCollection('quizResults', { orderField: 'takenAt' });
  const sessions = useCollection('studySessions', { orderField: 'createdAt', limitTo: 500 });
  const plans = useCollection('studyPlans', { orderField: 'createdAt' });
  const achievements = useCollection('achievements');

  const loading = [documents, results, sessions, plans, achievements].some((source) => source.loading);
  const error = [documents, results, sessions, plans, achievements].find((source) => source.error)?.error ?? null;

  const derived = useMemo(() => {
    const today = toDateKey();
    const topicStats = computeTopicStats(results.data);
    const tasks = plans.data.flatMap((plan) => plan.tasks ?? []);
    return {
      today,
      topicStats,
      weak: weakTopics(topicStats),
      strong: strongTopics(topicStats),
      quizAverage: averagePercentage(results.data),
      accuracy: overallAccuracy(results.data),
      attempted: questionsAttempted(results.data),
      studyMinutes: totalMinutes(sessions.data),
      streak: effectiveStreak(profile?.streak, today),
      health: computeLearningHealth({ results: results.data, sessions: sessions.data, tasks, today }),
    };
  }, [results.data, sessions.data, plans.data, profile?.streak]);

  return {
    loading,
    error,
    documents: documents.data,
    results: results.data,
    sessions: sessions.data,
    plans: plans.data,
    achievements: achievements.data,
    ...derived,
  };
}
