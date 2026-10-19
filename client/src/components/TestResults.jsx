import { Link } from 'react-router-dom';
import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { formatClock } from '../utils/format';
import { weakTopicsFromBreakdown } from '../utils/scoring';
import Button, { buttonClasses } from './ui/Button';

const STATUS_ICON = {
  correct: { icon: CheckCircle2, color: 'text-chalk-700', label: 'Correct' },
  partial: { icon: MinusCircle, color: 'text-marigold-500', label: 'Partly correct' },
  incorrect: { icon: XCircle, color: 'text-danger', label: 'Incorrect' },
  skipped: { icon: MinusCircle, color: 'text-muted', label: 'Not answered' },
};

const link = (path, docId, topic) => `${path}?${new URLSearchParams({ docId, ...(topic ? { topic } : {}) })}`;

export default function TestResults({ result, timeUsed, docId, demo = false, onRetry, retryLabel = 'Try again' }) {
  const weak = weakTopicsFromBreakdown(result.topicBreakdown);

  return (
    <div className="mx-auto max-w-2xl">
      <section className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <p className="text-sm text-muted">Your score</p>
        <p className="mt-1 font-display text-6xl font-semibold">{result.percentage}%</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted">Marks</dt>
            <dd className="text-lg font-semibold">
              {result.score} / {result.totalMarks}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Correct</dt>
            <dd className="text-lg font-semibold">
              {result.correctCount} of {result.questionCount}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Accuracy</dt>
            <dd className="text-lg font-semibold">{result.accuracy}%</dd>
          </div>
          <div>
            <dt className="text-muted">Time used</dt>
            <dd className="text-lg font-semibold">{formatClock(timeUsed)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-muted">Accuracy is the share of attempted questions answered fully correctly.</p>
      </section>

      <section className="mt-6 rounded-xl border border-line bg-white p-6">
        <h2 className="text-2xl font-semibold">{weak.length > 0 ? 'Topics to revise' : 'Topic check'}</h2>
        {weak.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No topic scored below 60% in this attempt.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {weak.map((entry) => (
              <li key={entry.topic} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                <p className="text-sm">
                  <span className="font-semibold">{entry.topic}</span> <span className="text-muted">({entry.percentage}%)</span>
                </p>
                {!demo && (
                  <div className="flex flex-wrap gap-2 text-sm font-medium text-chalk-700">
                    <Link className="underline" to={link('/notes', docId, entry.topic)}>
                      Review notes
                    </Link>
                    <Link className="underline" to={link('/flashcards', docId, entry.topic)}>
                      Flashcards
                    </Link>
                    <Link className="underline" to={link('/quiz', docId, entry.topic)}>
                      Targeted quiz
                    </Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <h2 className="mb-3 mt-8 text-2xl font-semibold">Review your answers</h2>
      <ol className="space-y-4">
        {result.items.map((item) => {
          const { icon: Icon, color, label } = STATUS_ICON[item.status];
          return (
            <li key={item.index} className="rounded-xl border border-line bg-white p-5">
              <div className="flex items-start gap-3">
                <Icon className={`mt-1 h-5 w-5 shrink-0 ${color}`} aria-label={label} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted">{item.topic}</p>
                  <p className="mt-0.5 font-semibold">{item.question}</p>

                  {item.type === 'mcq' ? (
                    <div className="mt-3 space-y-1 text-sm">
                      <p>
                        <span className="text-muted">Your answer: </span>
                        {item.answer == null ? 'Not answered' : item.options[item.answer]}
                      </p>
                      {item.answer !== item.correctIndex && (
                        <p>
                          <span className="text-muted">Correct answer: </span>
                          <span className="font-medium">{item.options[item.correctIndex]}</span>
                        </p>
                      )}
                      {item.explanation && <p className="pt-1 text-muted">{item.explanation}</p>}
                    </div>
                  ) : (
                    <div className="mt-3 space-y-1 text-sm">
                      <p className="whitespace-pre-wrap">
                        <span className="text-muted">Your answer: </span>
                        {item.answer?.trim() || 'Not answered'}
                      </p>
                      <p>
                        <span className="text-muted">Model answer: </span>
                        {item.modelAnswer}
                      </p>
                      <p className="text-muted">
                        You scored {item.earned} of {item.marks} marks.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap gap-3">
        {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
        {!demo && (
          <Link to="/progress" className={buttonClasses('secondary')}>
            View progress
          </Link>
        )}
      </div>
    </div>
  );
}
