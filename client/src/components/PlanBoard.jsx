import { Check } from 'lucide-react';
import { formatDay } from '../lib/dates';
import { formatMinutes } from '../utils/format';
import { groupTasks } from '../utils/planTasks';
import ProgressBar from './ui/ProgressBar';

const TYPE_LABELS = {
  study: 'Study',
  quiz: 'Quiz',
  flashcards: 'Flashcards',
  revision: 'Revision',
  'mock-test': 'Mock test',
  'final-revision': 'Final revision',
};

function TaskRow({ task, onToggle }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
        onClick={() => onToggle(task.id)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
          task.done ? 'border-chalk-700 bg-chalk-700 text-white' : 'border-muted bg-white'
        }`}
      >
        {task.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${task.done ? 'text-muted line-through' : ''}`}>{task.title}</p>
        <p className="text-xs text-muted">
          {TYPE_LABELS[task.type] ?? task.type} · {task.topic} · {formatMinutes(task.minutes)}
        </p>
      </div>
    </li>
  );
}

function Group({ title, tasks, onToggle, showDates }) {
  if (tasks.length === 0) return null;
  const dates = showDates ? [...new Set(tasks.map((task) => task.date))] : [null];

  return (
    <section className="mt-6">
      <h3 className="text-xl font-semibold">{title}</h3>
      {dates.map((date) => (
        <div key={date ?? 'all'} className="mt-2">
          {date && <p className="text-xs font-semibold text-muted">{formatDay(date)}</p>}
          <ul className="divide-y divide-line">
            {tasks
              .filter((task) => !date || task.date === date)
              .map((task) => (
                <TaskRow key={task.id} task={task} onToggle={onToggle} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function PlanBoard({ tasks, today, onToggle }) {
  const groups = groupTasks(tasks, today);
  const progress = tasks.length ? (groups.completed.length / tasks.length) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">{Math.round(progress)}% complete</span>
        <span className="text-muted">
          {groups.completed.length} of {tasks.length} tasks
        </span>
      </div>
      <ProgressBar value={progress} label="Plan progress" className="mt-2" />

      <Group title="Today" tasks={groups.today} onToggle={onToggle} />
      {groups.today.length === 0 && groups.overdue.length === 0 && groups.upcoming.length > 0 && (
        <p className="mt-6 text-sm text-muted">Nothing left for today. Your next tasks are below.</p>
      )}
      <Group title="Earlier, not finished" tasks={groups.overdue} onToggle={onToggle} showDates />
      <Group title="Upcoming" tasks={groups.upcoming} onToggle={onToggle} showDates />
      <Group title="Completed" tasks={groups.completed} onToggle={onToggle} />
    </div>
  );
}
