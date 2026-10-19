import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { formatClock } from '../utils/format';
import Button from './ui/Button';
import ProgressBar from './ui/ProgressBar';

// Shows questions one at a time without revealing answers. Used by quizzes, mock tests and the demo.
export default function TestPlayer({ questions, timeLimitSeconds = null, onSubmit }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => questions.map(() => null));
  const [remaining, setRemaining] = useState(timeLimitSeconds);
  const startedAt = useRef(Date.now());
  const answersRef = useRef(answers);
  const submitted = useRef(false);
  answersRef.current = answers;

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    onSubmit({ answers: answersRef.current, timeUsed: Math.round((Date.now() - startedAt.current) / 1000) });
  }, [onSubmit]);

  useEffect(() => {
    if (timeLimitSeconds == null) return undefined;
    const timer = setInterval(() => {
      const left = timeLimitSeconds - Math.floor((Date.now() - startedAt.current) / 1000);
      setRemaining(Math.max(left, 0));
      if (left <= 0) {
        clearInterval(timer);
        submit();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLimitSeconds, submit]);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const unanswered = answers.filter((answer) => answer == null || answer === '').length;
  const setAnswer = (value) => setAnswers((current) => current.map((item, i) => (i === index ? value : item)));

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        {remaining != null && (
          <span className={`flex items-center gap-1.5 font-semibold ${remaining <= 60 ? 'text-danger' : 'text-ink'}`}>
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span aria-label="Time remaining">{formatClock(remaining)}</span>
          </span>
        )}
      </div>
      <ProgressBar value={((index + 1) / questions.length) * 100} label="Test progress" />

      <section className="mt-6 rounded-xl border border-line bg-white p-5 sm:p-7">
        <p className="text-xs font-semibold text-muted">
          {question.topic}
          {question.type === 'short' ? ` · ${question.marks} marks` : ''}
        </p>
        <h2 className="mt-2 text-2xl font-semibold leading-snug">{question.question}</h2>

        {question.type === 'short' ? (
          <div className="mt-5">
            <label htmlFor="short-answer" className="sr-only">
              Your answer
            </label>
            <textarea
              id="short-answer"
              rows={7}
              value={answers[index] ?? ''}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Write your answer here. You will compare it with a model answer afterwards."
              className="w-full rounded-lg border border-line bg-white p-3 text-sm"
            />
          </div>
        ) : (
          <fieldset className="mt-5 space-y-2.5">
            <legend className="sr-only">Choose one answer</legend>
            {question.options.map((option, optionIndex) => (
              <label
                key={option}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-sm ${
                  answers[index] === optionIndex ? 'border-chalk-600 bg-chalk-50' : 'border-line hover:bg-chalk-50/60'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${index}`}
                  checked={answers[index] === optionIndex}
                  onChange={() => setAnswer(optionIndex)}
                  className="mt-0.5 accent-chalk-700"
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        )}
      </section>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>
        {isLast ? (
          <Button onClick={submit}>{unanswered > 0 ? `Submit (${unanswered} unanswered)` : 'Submit'}</Button>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <nav className="mt-6 flex flex-wrap gap-1.5" aria-label="Jump to question">
        {questions.map((item, i) => {
          const done = answers[i] != null && answers[i] !== '';
          return (
            <button
              key={item.question + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Question ${i + 1}${done ? ', answered' : ''}`}
              aria-current={i === index}
              className={`h-8 w-8 rounded-md border text-xs font-semibold ${
                i === index ? 'border-chalk-700 bg-chalk-700 text-white' : done ? 'border-chalk-600 bg-chalk-100' : 'border-line bg-white'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
