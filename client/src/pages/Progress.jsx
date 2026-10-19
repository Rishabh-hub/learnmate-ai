import { useState } from 'react';
import { Award, Lock } from 'lucide-react';
import StudyActivityChart from '../components/charts/StudyActivityChart';
import ScoreTrendChart from '../components/charts/ScoreTrendChart';
import TopicAccuracyChart from '../components/charts/TopicAccuracyChart';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../hooks/useStudyData';
import { apiRequest } from '../lib/api';
import { lastNDays } from '../lib/dates';
import { BADGES } from '../utils/badges';
import { formatMinutes, percentLabel } from '../utils/format';
import { minutesByDay } from '../utils/stats';
import { levelProgress } from '../utils/xp';

const HEALTH_PARTS = [
  ['quiz', 'Quiz performance'],
  ['consistency', 'Study consistency'],
  ['completion', 'Plan completion'],
  ['revision', 'Revision frequency'],
];

function Stat({ label, value }) {
  return (
    <div className="bg-white p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold">{value}</dd>
    </div>
  );
}

export default function Progress() {
  const { profile } = useAuth();
  const data = useStudyData();
  const [advice, setAdvice] = useState(null);
  const [advising, setAdvising] = useState(false);
  const [adviceError, setAdviceError] = useState('');

  async function getAdvice() {
    setAdvising(true);
    setAdviceError('');
    try {
      const response = await apiRequest('/api/ai/weak-topics', {
        method: 'POST',
        body: {
          docId: data.weak[0].docId,
          stats: data.weak.slice(0, 5).map((stat) => ({ topic: stat.topic, correct: stat.earned, total: stat.total })),
        },
      });
      setAdvice(response.advice);
    } catch (requestError) {
      setAdviceError(requestError.message);
    } finally {
      setAdvising(false);
    }
  }

  if (data.loading) return <p className="text-sm text-muted">Loading your progress...</p>;

  const xp = levelProgress(profile?.xp ?? 0);
  const earned = new Set(data.achievements.map((item) => item.id));
  const quizCount = data.results.length;
  const { health } = data;

  return (
    <div>
      <PageHeader title="Progress" description="How you are doing, based on the quizzes, mock tests and study sessions you have completed." />
      {data.error && <Alert type="error">{data.error}</Alert>}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
        <Stat label="Quizzes and mock tests" value={quizCount} />
        <Stat label="Average score" value={percentLabel(data.quizAverage)} />
        <Stat label="Questions attempted" value={data.attempted} />
        <Stat label="Accuracy" value={percentLabel(data.accuracy)} />
        <Stat label="Study time" value={formatMinutes(data.studyMinutes)} />
        <Stat label="Topics completed" value={data.strong.length} />
        <Stat label="Current streak" value={`${data.streak} days`} />
        <Stat label="Level" value={xp.level} />
      </dl>
      <p className="mt-2 text-xs text-muted">A topic counts as completed when you score 80% or more on it in recent quizzes.</p>

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">Learning health</h2>
            <p className="mt-1 text-sm text-muted">An indicator made by this app from your activity. It is not a scientifically validated measure.</p>
          </div>
          <p className="font-display text-5xl font-semibold">
            {health.score ?? '-'}
            {health.score != null && <span className="ml-2 text-base font-sans font-medium text-muted">{health.label}</span>}
          </p>
        </div>
        {health.score == null ? (
          <p className="mt-4 text-sm text-muted">Finish a quiz or a study session and your score will appear.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {HEALTH_PARTS.map(([key, label]) => (
              <li key={key}>
                <div className="flex justify-between text-sm">
                  <span>{label}</span>
                  <span className="text-muted">{health.parts[key] == null ? 'No data yet' : `${health.parts[key]}%`}</span>
                </div>
                <ProgressBar value={health.parts[key] ?? 0} label={label} className="mt-1" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <StudyActivityChart data={minutesByDay(data.sessions, lastNDays(14))} title="Study activity" description="Minutes studied, last 14 days" />
        <ScoreTrendChart results={data.results} />
        <div className="lg:col-span-2">
          <TopicAccuracyChart stats={data.topicStats} />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-xl font-semibold">Strong topics</h2>
          {data.strong.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Topics you score 80% or more on will be listed here.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {data.strong.map((stat) => (
                <li key={stat.key} className="flex justify-between">
                  <span>{stat.topic}</span>
                  <span className="text-muted">{Math.round(stat.accuracy * 100)}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-xl font-semibold">Weak topics</h2>
          {data.weak.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No topic is below 60% right now.</p>
          ) : (
            <>
              <ul className="mt-2 space-y-1 text-sm">
                {data.weak.map((stat) => (
                  <li key={stat.key} className="flex justify-between">
                    <span>{stat.topic}</span>
                    <span className="text-muted">{Math.round(stat.accuracy * 100)}%</span>
                  </li>
                ))}
              </ul>
              <Button variant="secondary" className="mt-3" onClick={getAdvice} loading={advising}>
                Get AI revision advice
              </Button>
            </>
          )}
          {adviceError && (
            <Alert type="error" className="mt-3">
              {adviceError}
            </Alert>
          )}
        </section>
      </div>

      {advice && (
        <section className="mt-4 space-y-3" aria-label="Revision advice">
          {advice.map((entry) => (
            <div key={entry.topic} className="rounded-xl border border-line bg-white p-5">
              <p className="font-semibold">
                {entry.topic} <span className="font-normal text-muted">· about {entry.minutes} min today</span>
              </p>
              <p className="mt-1 text-sm text-muted">{entry.reason}</p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {entry.actions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-xs text-muted">Advice is written by AI from your scores. Use it as a suggestion, not a diagnosis.</p>
        </section>
      )}

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold">Level {xp.level}</h2>
          <p className="text-sm text-muted">
            {xp.current} / {xp.needed} XP to level {xp.level + 1}
          </p>
        </div>
        <ProgressBar value={(xp.current / xp.needed) * 100} label="XP to next level" className="mt-3" />

        <h3 className="mt-6 text-xl font-semibold">Badges</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const unlocked = earned.has(badge.id);
            const Icon = unlocked ? Award : Lock;
            return (
              <li key={badge.id} className={`flex items-start gap-3 rounded-lg border p-3 ${unlocked ? 'border-marigold-500/50 bg-marigold-400/10' : 'border-line'}`}>
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${unlocked ? 'text-marigold-500' : 'text-muted'}`} aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">{badge.name}</p>
                  <p className="text-xs text-muted">{badge.description}</p>
                  <p className="sr-only">{unlocked ? 'Earned' : 'Locked'}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
