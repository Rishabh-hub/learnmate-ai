import { useState } from 'react';
import Button from './ui/Button';

const CHOICES = [
  { value: 1, label: 'Got it' },
  { value: 0.5, label: 'Partly' },
  { value: 0, label: 'Missed' },
];

// Short answers are marked by the student against the model answer. The AI does not grade them.
export default function SelfMarkStep({ questions, answers, onDone }) {
  const shortIndexes = questions.map((q, i) => (q.type === 'short' ? i : null)).filter((i) => i !== null);
  const [marks, setMarks] = useState({});
  const complete = shortIndexes.every((i) => marks[i] !== undefined);

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-3xl font-semibold">Mark your written answers</h2>
      <p className="mt-2 text-sm text-muted">
        Compare each answer with the model answer and key points, then mark yourself honestly. Model answers are written by AI
        from your material, so check them against your notes if something looks off.
      </p>

      <div className="mt-6 space-y-5">
        {shortIndexes.map((i) => (
          <section key={i} className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs font-semibold text-muted">
              {questions[i].topic} · {questions[i].marks} marks
            </p>
            <h3 className="mt-1 text-xl font-semibold">{questions[i].question}</h3>
            <p className="mt-3 text-xs font-semibold text-muted">Your answer</p>
            <p className="mt-1 whitespace-pre-wrap rounded-lg bg-paper p-3 text-sm">{answers[i]?.trim() || 'No answer written.'}</p>
            <p className="mt-3 text-xs font-semibold text-muted">Model answer</p>
            <p className="mt-1 text-sm">{questions[i].modelAnswer}</p>
            {questions[i].keyPoints.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-sm text-muted">
                {questions[i].keyPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex gap-2" role="radiogroup" aria-label="Mark this answer">
              {CHOICES.map((choice) => (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={marks[i] === choice.value}
                  onClick={() => setMarks({ ...marks, [i]: choice.value })}
                  className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                    marks[i] === choice.value ? 'border-chalk-700 bg-chalk-700 text-white' : 'border-line bg-white hover:bg-chalk-50'
                  }`}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Button className="mt-6" onClick={() => onDone(marks)} disabled={!complete}>
        See results
      </Button>
    </div>
  );
}
