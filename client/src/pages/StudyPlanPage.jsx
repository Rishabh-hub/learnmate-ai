import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Target } from 'lucide-react';
import PlanBoard from '../components/PlanBoard';
import Alert from '../components/ui/Alert';
import Button, { buttonClasses } from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import SelectField from '../components/ui/SelectField';
import TextField from '../components/ui/TextField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCollection } from '../hooks/useCollection';
import { apiRequest } from '../lib/api';
import { addDays, daysBetween, formatDay, toDateKey } from '../lib/dates';
import { createPlan, deletePlan, updatePlanTasks } from '../services/contentService';
import { evaluateBadges, recordActivity } from '../services/progressService';
import { daysToTasks, mergeAdaptedTasks } from '../utils/planTasks';
import { computeReadiness } from '../utils/readiness';
import { computeTopicStats, strongTopics, weakTopics } from '../utils/stats';
import { taskXp } from '../utils/xp';

const LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];
const TIMES = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'night', label: 'Night' },
];
const MISSING_HINTS = {
  accuracy: 'Take a quiz on these topics',
  completion: 'Tick off tasks that are due',
  mock: 'Take a mock test',
};

function ReadinessPanel({ readiness, strong, weak }) {
  const action = weak.length
    ? `Spend 60 minutes revising ${weak[0].topic} today.`
    : readiness.missing.includes('accuracy')
      ? 'Take a quiz on your topics so LearnMate can measure how well you know them.'
      : readiness.missing.includes('mock')
        ? 'Take a mock test to check how ready you are.'
        : 'Keep going with today\u2019s tasks.';

  return (
    <section className="mt-6 rounded-xl border border-line bg-white p-5">
      <h2 className="text-2xl font-semibold">Exam readiness</h2>
      {readiness.percent == null ? (
        <p className="mt-2 text-sm text-muted">Not enough data yet. Finish a quiz, a mock test, or a due task to see your readiness.</p>
      ) : (
        <>
          <p className="mt-1 font-display text-5xl font-semibold">{readiness.percent}%</p>
          <p className="mt-1 text-xs text-muted">
            An estimate from your quiz accuracy on these topics, the tasks that are due, and your latest mock test.
            {readiness.missing.length > 0 && ` Not counted yet: ${readiness.missing.map((key) => MISSING_HINTS[key].toLowerCase()).join(', ')}.`}
          </p>
        </>
      )}

      <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-semibold">Strong topics</p>
          {strong.length ? (
            <ul className="mt-1 list-disc pl-5 text-muted">
              {strong.map((stat) => (
                <li key={stat.key}>{stat.topic}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted">None yet.</p>
          )}
        </div>
        <div>
          <p className="font-semibold">Weak topics</p>
          {weak.length ? (
            <ul className="mt-1 list-disc pl-5 text-muted">
              {weak.map((stat) => (
                <li key={stat.key}>
                  {stat.topic} ({Math.round(stat.accuracy * 100)}%)
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted">None found.</p>
          )}
        </div>
      </div>

      <p className="mt-4 rounded-lg bg-chalk-50 p-3 text-sm">
        <span className="font-semibold">Recommended: </span>
        {action}
      </p>
    </section>
  );
}

// Planner and Exam Mode share one page. mode is 'planner' or 'exam'.
export default function StudyPlanPage({ mode }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const isExam = mode === 'exam';
  const today = toDateKey();

  const { data: allDocs } = useCollection('documents', { orderField: 'createdAt' });
  const { data: results } = useCollection('quizResults', { orderField: 'takenAt' });
  const { data: plans, loading, error } = useCollection('studyPlans', { orderField: 'createdAt' });
  const { data: achievements } = useCollection('achievements');
  const documents = useMemo(() => allDocs.filter((item) => item.status === 'ready'), [allDocs]);

  const plan = plans.find((item) => item.type === mode) ?? null;

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    docId: '',
    subject: '',
    examDate: addDays(today, 14),
    hours: '2',
    level: 'intermediate',
    preferredTime: 'evening',
    targetScore: '80',
    typedTopics: '',
  });
  const [excluded, setExcluded] = useState([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const chosenDoc = documents.find((item) => item.id === form.docId) ?? null;
  const docTopics = chosenDoc?.topics ?? [];
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  // Topic stats for the plan's document, used for adapting the plan and for readiness.
  const planResults = useMemo(() => (plan?.docId ? results.filter((item) => item.docId === plan.docId) : results), [results, plan]);
  const planStats = useMemo(() => computeTopicStats(planResults).filter((stat) => plan?.topics?.includes(stat.topic)), [planResults, plan]);
  const planWeak = weakTopics(planStats);

  const readiness = useMemo(
    () =>
      plan
        ? computeReadiness({
            tasks: plan.tasks,
            topicStats: planStats,
            mockResults: planResults.filter((item) => item.kind === 'mock'),
            topics: plan.topics,
            today,
          })
        : null,
    [plan, planStats, planResults, today],
  );

  const awardedReady = useRef(false);
  const alreadyEarned = achievements.some((item) => item.id === 'exam-ready');
  useEffect(() => {
    if (!isExam || !readiness?.percent || readiness.percent < 80 || alreadyEarned || awardedReady.current) return;
    awardedReady.current = true;
    evaluateBadges(user.uid, { readiness: readiness.percent })
      .then((badges) => badges.forEach((badge) => notify(`Badge earned: ${badge.name}`, 'success')))
      .catch((badgeError) => console.warn('Could not award badge:', badgeError));
  }, [isExam, readiness, alreadyEarned, user, notify]);

  function topicsForRequest() {
    if (chosenDoc && docTopics.length > 0) return docTopics.filter((name) => isExam || !excluded.includes(name));
    return form.typedTopics.split('\n').map((line) => line.trim()).filter(Boolean);
  }

  function weakFor(docId) {
    const stats = computeTopicStats(docId ? results.filter((item) => item.docId === docId) : results);
    return weakTopics(stats).map((stat) => ({ topic: stat.topic, accuracy: stat.accuracy }));
  }

  async function generate(event) {
    event.preventDefault();
    setProblem('');

    const subject = (chosenDoc?.subject ?? form.subject).trim();
    const topics = topicsForRequest();
    const hours = Number(form.hours);
    const targetScore = Number(form.targetScore);
    const daysLeft = daysBetween(today, form.examDate);

    if (subject.length < 2) return setProblem('Enter the subject.');
    if (!form.examDate || daysLeft < 0 || daysLeft > 89) return setProblem('Choose an exam date between today and 90 days from now.');
    if (!(hours >= 0.5 && hours <= 16)) return setProblem('Study hours per day must be between 0.5 and 16.');
    if (!(targetScore >= 30 && targetScore <= 100)) return setProblem('Target score must be between 30 and 100.');
    if (topics.length === 0) return setProblem('Choose or enter at least one topic.');

    setBusy(true);
    try {
      const data = await apiRequest('/api/ai/plan', {
        method: 'POST',
        body: {
          mode,
          today,
          examDate: form.examDate,
          subject,
          topics,
          hoursPerDay: hours,
          level: form.level,
          preferredTime: form.preferredTime,
          targetScore,
          weakTopics: weakFor(chosenDoc?.id),
        },
      });

      await createPlan(user.uid, {
        type: mode,
        docId: chosenDoc?.id ?? null,
        docTitle: chosenDoc?.title ?? null,
        subject,
        examDate: form.examDate,
        hoursPerDay: hours,
        level: form.level,
        preferredTime: form.preferredTime,
        targetScore,
        topics,
        tasks: daysToTasks(data.days, today),
      });
      if (plan) await deletePlan(user.uid, plan.id).catch(() => {});
      setShowForm(false);
    } catch (requestError) {
      setProblem(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(taskId) {
    const task = plan.tasks.find((item) => item.id === taskId);
    const completing = !task.done;
    const tasks = plan.tasks.map((item) => (item.id === taskId ? { ...item, done: completing, awarded: item.awarded || completing } : item));

    try {
      await updatePlanTasks(user.uid, plan.id, tasks);
      // XP and study time are given once per task, so ticking it on and off cannot be used to farm them.
      if (completing && !task.awarded) {
        const badges = await recordActivity(user.uid, {
          activity: task.type,
          minutes: task.minutes,
          topic: task.topic,
          docId: plan.docId,
          xp: taskXp(task.minutes),
        });
        badges.forEach((badge) => notify(`Badge earned: ${badge.name}`, 'success'));
      }
    } catch {
      notify('Could not update the task. Please try again.', 'error');
    }
  }

  async function adaptPlan() {
    setBusy(true);
    try {
      const data = await apiRequest('/api/ai/plan', {
        method: 'POST',
        body: {
          mode,
          today,
          examDate: plan.examDate,
          subject: plan.subject,
          topics: plan.topics,
          hoursPerDay: plan.hoursPerDay,
          level: plan.level,
          preferredTime: plan.preferredTime,
          targetScore: plan.targetScore,
          weakTopics: planWeak.map((stat) => ({ topic: stat.topic, accuracy: stat.accuracy })),
        },
      });
      await updatePlanTasks(user.uid, plan.id, mergeAdaptedTasks(plan.tasks, daysToTasks(data.days, today), today));
      notify('Your plan was updated to give weak topics more time.', 'success');
    } catch (requestError) {
      notify(requestError.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  const daysLeft = plan ? daysBetween(today, plan.examDate) : null;
  const formVisible = showForm || !plan;
  const title = isExam ? 'Exam mode' : 'Study planner';

  return (
    <div>
      <PageHeader
        title={title}
        description={
          isExam
            ? 'An intensive plan with mock tests, weak-topic revision and a final revision day, counting down to your exam.'
            : 'A day-by-day plan that fits the hours you have and gives weak topics more time.'
        }
        actions={
          plan && !showForm ? (
            <Button variant="secondary" onClick={() => setShowForm(true)}>
              Create a new plan
            </Button>
          ) : null
        }
      />
      {error && <Alert type="error">{error}</Alert>}

      {formVisible ? (
        <form onSubmit={generate} noValidate className="rounded-xl border border-line bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Study material"
              value={form.docId}
              onChange={(event) => {
                setForm({ ...form, docId: event.target.value });
                setExcluded([]);
              }}
              options={[{ value: '', label: 'None, I will type my topics' }, ...documents.map((item) => ({ value: item.id, label: item.title }))]}
            />
            {!chosenDoc && <TextField label="Subject" value={form.subject} onChange={update('subject')} />}
            <TextField label="Exam date" type="date" min={today} max={addDays(today, 89)} value={form.examDate} onChange={update('examDate')} />
            <TextField label="Study hours per day" type="number" min="0.5" max="16" step="0.5" value={form.hours} onChange={update('hours')} />
            <TextField label="Target score (%)" type="number" min="30" max="100" value={form.targetScore} onChange={update('targetScore')} />
            {!isExam && <SelectField label="Current preparation" value={form.level} onChange={update('level')} options={LEVELS} />}
            {!isExam && <SelectField label="Preferred study time" value={form.preferredTime} onChange={update('preferredTime')} options={TIMES} />}
          </div>

          <div className="mt-5">
            <p className="text-sm font-medium">{isExam ? 'Topics' : 'Chapters and topics to include'}</p>
            {chosenDoc && docTopics.length > 0 ? (
              isExam ? (
                <p className="mt-1 text-sm text-muted">All {docTopics.length} topics from this document will be covered.</p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {docTopics.map((name) => (
                    <label key={name} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="accent-chalk-700"
                        checked={!excluded.includes(name)}
                        onChange={() => setExcluded(excluded.includes(name) ? excluded.filter((item) => item !== name) : [...excluded, name])}
                      />
                      {name}
                    </label>
                  ))}
                </div>
              )
            ) : (
              <>
                <label htmlFor="typed-topics" className="sr-only">
                  Topics, one per line
                </label>
                <textarea
                  id="typed-topics"
                  rows={5}
                  value={form.typedTopics}
                  onChange={update('typedTopics')}
                  placeholder={'One topic per line, for example:\nWater treatment\nCorrosion'}
                  className="mt-2 w-full rounded-lg border border-line p-3 text-sm"
                />
                {chosenDoc && <p className="mt-1 text-xs text-muted">This document has no detected topics yet. Detect them on the Notes page, or type them here.</p>}
              </>
            )}
          </div>

          {problem && (
            <Alert type="error" className="mt-4">
              {problem}
            </Alert>
          )}
          <div className="mt-5 flex gap-2">
            <Button type="submit" loading={busy}>
              {busy ? 'Building your plan...' : isExam ? 'Create exam plan' : 'Create study plan'}
            </Button>
            {plan && (
              <Button variant="ghost" onClick={() => setShowForm(false)} disabled={busy}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      ) : (
        <>
          <section className="rounded-xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">{plan.subject}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    Exam on {formatDay(plan.examDate)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Target className="h-4 w-4" aria-hidden="true" />
                    Target {plan.targetScore}%
                  </span>
                </p>
              </div>
              <p className="font-display text-3xl font-semibold" aria-live="polite">
                {daysLeft > 0 ? `Exam in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}` : daysLeft === 0 ? 'Exam day is today' : 'Exam date has passed'}
              </p>
            </div>

            {planWeak.length > 0 && daysLeft >= 0 && (
              <Alert type="warning" className="mt-4">
                <p>
                  Your quiz results show weak spots: {planWeak.map((stat) => stat.topic).join(', ')}.
                </p>
                <Button variant="secondary" className="mt-2" onClick={adaptPlan} loading={busy}>
                  Give weak topics more time
                </Button>
              </Alert>
            )}
          </section>

          {isExam && readiness && (
            <>
              <ReadinessPanel readiness={readiness} strong={strongTopics(planStats)} weak={planWeak} />
              <div className="mt-4">
                <Link to={plan.docId ? `/mock-test?docId=${plan.docId}` : '/mock-test'} className={buttonClasses('secondary')}>
                  Take a mock test
                </Link>
              </div>
            </>
          )}

          <section className="mt-6 rounded-xl border border-line bg-white p-5">
            <PlanBoard tasks={plan.tasks} today={today} onToggle={toggleTask} />
            <p className="mt-6 text-xs text-muted">Completing a task adds its planned time to your study time and earns XP once.</p>
          </section>
        </>
      )}
    </div>
  );
}
