import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
  FileText,
  Flame,
  Layers,
  ListChecks,
  MessageSquare,
  Sparkles,
  Timer,
  Upload as UploadIcon,
} from 'lucide-react';
import ConnectionCheck from '../components/ConnectionCheck';
import StudyActivityChart from '../components/charts/StudyActivityChart';
import ScoreTrendChart from '../components/charts/ScoreTrendChart';
import TopicAccuracyChart from '../components/charts/TopicAccuracyChart';
import WeakTopicAlerts from '../components/WeakTopicAlerts';
import Alert from '../components/ui/Alert';
import { buttonClasses } from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../hooks/useStudyData';
import { daysBetween, formatDay, lastNDays } from '../lib/dates';
import { formatMinutes, percentLabel } from '../utils/format';
import { millis, minutesByDay, minutesOn } from '../utils/stats';

const ACTIONS = [
  { to: '/upload', label: 'Upload study material', hint: 'Add a PDF', icon: UploadIcon },
  { to: '/chat', label: 'Ask LearnMate', hint: 'Questions about your notes', icon: MessageSquare },
  { to: '/notes', label: 'Generate notes', hint: 'Summaries and key points', icon: FileText },
  { to: '/quiz', label: 'Take a quiz', hint: 'Practise with MCQs', icon: ListChecks },
  { to: '/flashcards', label: 'Flashcards', hint: 'Flip and revise', icon: Layers },
  { to: '/planner', label: 'Study planner', hint: 'Plan your days', icon: CalendarDays },
  { to: '/mock-test', label: 'Mock test', hint: 'Timed exam practice', icon: Timer },
];

const ACTIVITY_LABELS = {
  quiz: 'quiz',
  mock: 'mock test',
  notes: 'notes',
  chat: 'chat',
  flashcards: 'flashcards',
  study: 'study task',
  revision: 'revision task',
  'final-revision': 'final revision',
  'mock-test': 'mock test task',
};

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 bg-white p-4">
      <Icon className="h-5 w-5 shrink-0 text-marigold-500" aria-hidden="true" />
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-xl font-semibold">{value}</dd>
      </div>
    </div>
  );
}

function recentActivity(results, sessions) {
  const items = [
    ...results.map((r) => ({
      id: `r-${r.id}`,
      at: millis(r.takenAt),
      text: `Scored ${r.percentage}% in a ${r.kind === 'mock' ? 'mock test' : 'quiz'} on ${r.topic}`,
    })),
    ...sessions.map((s) => ({
      id: `s-${s.id}`,
      at: millis(s.createdAt),
      text: `Studied ${formatMinutes(s.minutes)} (${ACTIVITY_LABELS[s.activity] ?? s.activity})`,
    })),
  ];
  return items.sort((a, b) => b.at - a.at).slice(0, 6);
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const data = useStudyData();
  const firstName = (profile?.name || user?.displayName || 'there').split(' ')[0];

  if (data.loading) return <p className="text-sm text-muted">Loading your dashboard...</p>;

  const todayTasks = data.plans.flatMap((plan) => plan.tasks ?? []).filter((task) => task.date === data.today);
  const tasksDone = todayTasks.filter((task) => task.done).length;
  const upcomingExams = data.plans
    .filter((plan) => plan.examDate && daysBetween(data.today, plan.examDate) >= 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate));
  const activity = recentActivity(data.results, data.sessions);
  const readyDocs = data.documents.filter((item) => item.status === 'ready');

  return (
    <div>
      <h1 className="text-4xl font-semibold">
        {greeting()}, {firstName}
      </h1>
      <p className="mt-2 text-muted">
        {readyDocs.length === 0 ? 'Add your first study material to get started.' : "Here is where your studying stands."}
      </p>
      {data.error && <Alert type="error" className="mt-4">{data.error}</Alert>}

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-5">
        <Stat icon={Flame} label="Current streak" value={`${data.streak} days`} />
        <Stat icon={Timer} label="Total study time" value={formatMinutes(data.studyMinutes)} />
        <Stat icon={ListChecks} label="Quiz average" value={percentLabel(data.quizAverage)} />
        <Stat icon={ClipboardCheck} label="Topics completed" value={data.strong.length} />
        <Stat icon={Sparkles} label="Level" value={`${profile?.level ?? 1} (${profile?.xp ?? 0} XP)`} />
      </dl>

      {readyDocs.length === 0 && (
        <section className="mt-6 rounded-xl border border-dashed border-line bg-white p-8 text-center">
          <h2 className="text-2xl font-semibold">No study material yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">Upload a PDF to unlock notes, quizzes, flashcards and plans. Or look around with sample data first.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to="/upload" className={buttonClasses('primary')}>
              Upload a PDF
            </Link>
            <Link to="/demo" className={buttonClasses('secondary')}>
              Try the demo
            </Link>
          </div>
        </section>
      )}

      <div className="mt-6">
        <WeakTopicAlerts weak={data.weak} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-xl font-semibold">Today</h2>
          <p className="mt-1 text-sm text-muted">{formatMinutes(minutesOn(data.sessions, data.today))} studied so far</p>
          {todayTasks.length > 0 ? (
            <>
              <p className="mt-3 text-sm font-medium">
                {tasksDone} of {todayTasks.length} planned tasks done
              </p>
              <ProgressBar value={(tasksDone / todayTasks.length) * 100} label="Today's tasks" className="mt-2" />
              <Link to="/planner" className="mt-3 inline-block text-sm font-medium text-chalk-700 underline">
                Open planner
              </Link>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">No planned tasks today.</p>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-xl font-semibold">Upcoming exams</h2>
          {upcomingExams.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Create a plan in Exam mode to see your countdown.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {upcomingExams.slice(0, 3).map((plan) => (
                <li key={plan.id} className="flex justify-between gap-2">
                  <span className="font-medium">{plan.subject}</span>
                  <span className="text-muted">
                    {formatDay(plan.examDate)} · {daysBetween(data.today, plan.examDate)}d
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-xl font-semibold">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Your quizzes and study sessions will appear here.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {activity.map((item) => (
                <li key={item.id} className="text-muted">
                  {item.text}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <StudyActivityChart data={minutesByDay(data.sessions, lastNDays(7))} title="Weekly study activity" description="Minutes studied, last 7 days" />
        <ScoreTrendChart results={data.results} />
        <div className="lg:col-span-2">
          <TopicAccuracyChart stats={data.topicStats} />
        </div>
      </div>

      <h2 className="mb-3 mt-10 text-2xl font-semibold">Start studying</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIONS.map(({ to, label, hint, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="flex h-full items-start gap-3 rounded-xl border border-line bg-white p-4 hover:border-chalk-600">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-chalk-600" aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted">{hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <details className="mt-10 text-sm">
        <summary className="cursor-pointer font-medium text-muted">Having trouble? Run a connection check</summary>
        <ConnectionCheck />
      </details>
    </div>
  );
}
