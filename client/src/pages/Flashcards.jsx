import { useState } from 'react';
import DocumentPicker from '../components/DocumentPicker';
import FlashcardDeck from '../components/FlashcardDeck';
import NeedDocument from '../components/NeedDocument';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import SelectField from '../components/ui/SelectField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCollection } from '../hooks/useCollection';
import { useDocumentSelection } from '../hooks/useDocumentSelection';
import { useSessionTimer } from '../hooks/useSessionTimer';
import { apiRequest } from '../lib/api';
import { saveFlashcards, setFlashcardStatus } from '../services/contentService';
import { recordActivity } from '../services/progressService';

const COUNTS = [8, 12, 20, 30].map((n) => ({ value: n, label: `${n} cards` }));

export default function Flashcards() {
  useSessionTimer('flashcards');
  const { user } = useAuth();
  const { notify } = useToast();
  const selection = useDocumentSelection();
  const { documents, loading, error, selectedDoc, docId, topic } = selection;
  const { data: cards } = useCollection('flashcards', { orderField: 'createdAt' });

  const [count, setCount] = useState(12);
  const [generating, setGenerating] = useState(false);
  const [problem, setProblem] = useState('');

  const deck = cards.filter((card) => card.docId === docId && (!topic || card.topic === topic));

  async function generate() {
    setGenerating(true);
    setProblem('');
    try {
      const data = await apiRequest('/api/ai/flashcards', { method: 'POST', body: { docId, topic, count } });
      await saveFlashcards(user.uid, { docId, docTitle: selectedDoc.title, cards: data.cards });
      notify(`${data.cards.length} flashcards added.`, 'success');
    } catch (requestError) {
      setProblem(requestError.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleStatus(card, status) {
    try {
      await setFlashcardStatus(user.uid, card.id, status);
      if (status === 'mastered') await recordActivity(user.uid, { activity: 'flashcards', xp: 3 });
    } catch {
      notify('Could not save your progress on this card.', 'error');
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  return (
    <div>
      <PageHeader title="Flashcards" description="Flip through cards made from your material and mark what you have mastered." />
      {error && <Alert type="error">{error}</Alert>}
      {documents.length === 0 ? (
        <NeedDocument feature="flashcards" />
      ) : (
        <>
          <section className="rounded-xl border border-line bg-white p-5">
            <DocumentPicker selection={selection}>
              <SelectField label="Cards to generate" value={count} onChange={(event) => setCount(Number(event.target.value))} options={COUNTS} />
              <div className="flex items-end">
                <Button onClick={generate} loading={generating} className="w-full">
                  Generate cards
                </Button>
              </div>
            </DocumentPicker>
            {problem && (
              <Alert type="error" className="mt-4">
                {problem}
              </Alert>
            )}
          </section>

          <div className="mt-8">
            {deck.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
                No flashcards for this selection yet. Generate a set above.
              </p>
            ) : (
              <FlashcardDeck cards={deck} onStatus={handleStatus} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
