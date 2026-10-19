import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const link = (path, stat) => `${path}?${new URLSearchParams({ docId: stat.docId, topic: stat.topic })}`;

// Shown when a topic scored under 60% across recent attempts, with the next steps to take.
export default function WeakTopicAlerts({ weak, limit = 3 }) {
  if (weak.length === 0) return null;

  return (
    <section className="space-y-3" aria-label="Topics that need revision">
      {weak.slice(0, limit).map((stat) => (
        <div key={stat.key} className="rounded-xl border border-marigold-500/40 bg-marigold-400/10 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-5 w-5 text-marigold-500" aria-hidden="true" />
            {stat.topic} needs revision
          </p>
          <p className="mt-1 text-sm text-muted">
            You scored {Math.round(stat.accuracy * 100)}% on this topic in {stat.attempts} recent {stat.attempts === 1 ? 'attempt' : 'attempts'}.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-chalk-700">
            <Link className="underline" to={link('/notes', stat)}>
              Review notes
            </Link>
            <Link className="underline" to={link('/flashcards', stat)}>
              Study flashcards
            </Link>
            <Link className="underline" to={link('/quiz', stat)}>
              Take a targeted quiz
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
