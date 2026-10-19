import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { saveTestResult } from '../services/progressService';
import { buildResult } from '../utils/scoring';
import SelfMarkStep from './SelfMarkStep';
import TestPlayer from './TestPlayer';
import TestResults from './TestResults';
import Alert from './ui/Alert';

// Runs one test from first question to saved result: taking, self-marking written answers, results.
// With persist={false} (demo mode) nothing is saved.
export default function TestSession({ kind, questions, meta, timeLimitSeconds = null, persist = true, onExit, retryLabel }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [phase, setPhase] = useState('taking');
  const [attempt, setAttempt] = useState(null);
  const [saveError, setSaveError] = useState(false);
  const saved = useRef(false);

  const hasShortAnswers = questions.some((q) => q.type === 'short');
  const result = attempt && phase === 'results' ? buildResult(questions, attempt.answers, attempt.selfMarks) : null;

  const handleSubmit = useCallback(
    ({ answers, timeUsed }) => {
      setAttempt({ answers, timeUsed, selfMarks: {} });
      setPhase(hasShortAnswers ? 'marking' : 'results');
    },
    [hasShortAnswers],
  );

  useEffect(() => {
    if (!result || !persist || saved.current) return;
    saved.current = true;

    saveTestResult(user.uid, { kind, ...meta, timeSeconds: attempt.timeUsed, result })
      .then((badges) => badges.forEach((badge) => notify(`Badge earned: ${badge.name}`, 'success')))
      .catch((error) => {
        console.error('Could not save result:', error);
        setSaveError(true);
      });
  }, [result, persist, user, kind, meta, attempt, notify]);

  if (phase === 'taking') {
    return <TestPlayer questions={questions} timeLimitSeconds={timeLimitSeconds} onSubmit={handleSubmit} />;
  }

  if (phase === 'marking') {
    return (
      <SelfMarkStep
        questions={questions}
        answers={attempt.answers}
        onDone={(selfMarks) => {
          setAttempt({ ...attempt, selfMarks });
          setPhase('results');
        }}
      />
    );
  }

  return (
    <>
      {saveError && (
        <Alert type="warning" className="mx-auto mb-4 max-w-2xl">
          Your result could not be saved, so it will not appear in your progress. Check your connection and take the test again if you want it counted.
        </Alert>
      )}
      <TestResults result={result} timeUsed={attempt.timeUsed} docId={meta?.docId} demo={!persist} onRetry={onExit} retryLabel={retryLabel} />
    </>
  );
}
