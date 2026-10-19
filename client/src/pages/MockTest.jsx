import { useState } from 'react';
import DocumentPicker from '../components/DocumentPicker';
import NeedDocument from '../components/NeedDocument';
import TestSession from '../components/TestSession';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import SelectField from '../components/ui/SelectField';
import { useDocumentSelection } from '../hooks/useDocumentSelection';
import { apiRequest } from '../lib/api';

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];
const FORMATS = [
  { value: 'mixed', label: 'Mixed (MCQ and short answer)' },
  { value: 'mcq', label: 'MCQ only' },
  { value: 'short', label: 'Short answer only' },
];
const COUNTS = [10, 15, 20, 30].map((n) => ({ value: n, label: `${n} questions` }));
const LIMITS = [15, 30, 45, 60, 90, 120].map((n) => ({ value: n, label: `${n} minutes` }));

export default function MockTest() {
  const selection = useDocumentSelection();
  const { documents, loading, error, selectedDoc, docId, topic } = selection;
  const [config, setConfig] = useState({ count: 15, difficulty: 'medium', format: 'mixed', minutes: 45 });
  const [test, setTest] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [problem, setProblem] = useState('');

  const update = (field) => (event) => setConfig({ ...config, [field]: event.target.value });

  async function generate() {
    setGenerating(true);
    setProblem('');
    try {
      const data = await apiRequest('/api/ai/mock-test', {
        method: 'POST',
        body: { docId, topic, difficulty: config.difficulty, format: config.format, count: Number(config.count) },
      });
      setTest({
        key: Date.now(),
        questions: data.questions,
        limit: Number(config.minutes) * 60,
        meta: { docId, docTitle: selectedDoc.title, topic, difficulty: config.difficulty },
      });
    } catch (requestError) {
      setProblem(requestError.message);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  if (test) {
    return (
      <TestSession
        key={test.key}
        kind="mock"
        questions={test.questions}
        meta={test.meta}
        timeLimitSeconds={test.limit}
        onExit={() => setTest(null)}
        retryLabel="New mock test"
      />
    );
  }

  return (
    <div>
      <PageHeader title="Mock test" description="Sit a timed, exam-style paper made from your material. The test submits itself when time runs out." />
      {error && <Alert type="error">{error}</Alert>}
      {documents.length === 0 ? (
        <NeedDocument feature="mock tests" />
      ) : (
        <section className="rounded-xl border border-line bg-white p-5">
          <DocumentPicker selection={selection}>
            <SelectField label="Difficulty" value={config.difficulty} onChange={update('difficulty')} options={DIFFICULTIES} />
            <SelectField label="Question types" value={config.format} onChange={update('format')} options={FORMATS} />
          </DocumentPicker>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField label="Number of questions" value={config.count} onChange={update('count')} options={COUNTS} />
            <SelectField label="Time limit" value={config.minutes} onChange={update('minutes')} options={LIMITS} />
          </div>
          {problem && (
            <Alert type="error" className="mt-4">
              {problem}
            </Alert>
          )}
          <Button className="mt-5" onClick={generate} loading={generating}>
            {generating ? 'Preparing your paper...' : 'Start mock test'}
          </Button>
        </section>
      )}
    </div>
  );
}
