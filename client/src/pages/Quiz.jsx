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
const COUNTS = [5, 10, 15, 20].map((n) => ({ value: n, label: `${n} questions` }));

export default function Quiz() {
  const selection = useDocumentSelection();
  const { documents, loading, error, selectedDoc, docId, topic } = selection;
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(10);
  const [test, setTest] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [problem, setProblem] = useState('');

  async function generate() {
    setGenerating(true);
    setProblem('');
    try {
      const data = await apiRequest('/api/ai/quiz', { method: 'POST', body: { docId, topic, difficulty, count } });
      setTest({
        key: Date.now(),
        questions: data.questions,
        meta: { docId, docTitle: selectedDoc.title, topic, difficulty },
      });
    } catch (requestError) {
      setProblem(requestError.message);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  if (test) {
    return <TestSession key={test.key} kind="quiz" questions={test.questions} meta={test.meta} onExit={() => setTest(null)} retryLabel="New quiz" />;
  }

  return (
    <div>
      <PageHeader title="Quiz" description="Practise with multiple-choice questions written from your material. Answers are shown only after you submit." />
      {error && <Alert type="error">{error}</Alert>}
      {documents.length === 0 ? (
        <NeedDocument feature="quizzes" />
      ) : (
        <section className="rounded-xl border border-line bg-white p-5">
          <DocumentPicker selection={selection}>
            <SelectField label="Difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)} options={DIFFICULTIES} />
            <SelectField label="Number of questions" value={count} onChange={(event) => setCount(Number(event.target.value))} options={COUNTS} />
          </DocumentPicker>
          {problem && (
            <Alert type="error" className="mt-4">
              {problem}
            </Alert>
          )}
          <Button className="mt-5" onClick={generate} loading={generating}>
            {generating ? 'Writing your quiz...' : 'Start quiz'}
          </Button>
        </section>
      )}
    </div>
  );
}
