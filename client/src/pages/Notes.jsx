import { useState } from 'react';
import { Copy, Download, Printer, RefreshCw, Save, Trash2 } from 'lucide-react';
import DocumentPicker from '../components/DocumentPicker';
import NeedDocument from '../components/NeedDocument';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCollection } from '../hooks/useCollection';
import { useDocumentSelection } from '../hooks/useDocumentSelection';
import { useSessionTimer } from '../hooks/useSessionTimer';
import { apiRequest } from '../lib/api';
import { notesToMarkdown } from '../lib/notesFormat';
import { deleteNote, saveNote } from '../services/contentService';
import { recordActivity } from '../services/progressService';

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h3 className="text-xl font-semibold">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

const Bullets = ({ items }) => (
  <ul className="list-disc space-y-1.5 pl-5">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

function NotesView({ notes }) {
  const { concepts, definitions, examples, formulas, importantPoints } = notes.detailed;
  return (
    <div>
      <Section title="Summary">
        <p>{notes.summary}</p>
      </Section>
      <h2 className="mt-8 border-t border-line pt-6 text-2xl font-semibold">Detailed notes</h2>
      {concepts.length > 0 && (
        <Section title="Concepts">
          <Bullets items={concepts} />
        </Section>
      )}
      {definitions.length > 0 && (
        <Section title="Definitions">
          <dl className="space-y-2">
            {definitions.map((entry) => (
              <div key={entry.term}>
                <dt className="font-semibold">{entry.term}</dt>
                <dd className="text-muted">{entry.meaning}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {examples.length > 0 && (
        <Section title="Examples">
          <Bullets items={examples} />
        </Section>
      )}
      {formulas.length > 0 && (
        <Section title="Formulas">
          <ul className="space-y-1.5">
            {formulas.map((formula) => (
              <li key={formula}>
                <code className="rounded bg-chalk-50 px-2 py-1 font-mono text-[13px]">{formula}</code>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {importantPoints.length > 0 && (
        <Section title="Important points">
          <Bullets items={importantPoints} />
        </Section>
      )}
      {notes.quickRevision.length > 0 && (
        <div className="mt-8 rounded-lg bg-chalk-50 p-4">
          <h2 className="text-2xl font-semibold">Quick revision</h2>
          <div className="mt-2 text-sm">
            <Bullets items={notes.quickRevision} />
          </div>
        </div>
      )}
      {notes.importantQuestions.length > 0 && (
        <Section title="Important questions">
          <ol className="list-decimal space-y-1.5 pl-5">
            {notes.importantQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </Section>
      )}
    </div>
  );
}

export default function Notes() {
  useSessionTimer('notes');
  const { user } = useAuth();
  const { notify } = useToast();
  const selection = useDocumentSelection();
  const { documents, loading, error, selectedDoc, docId, topic } = selection;
  const { data: savedNotes } = useCollection('notes', { orderField: 'createdAt' });

  const [current, setCurrent] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  const savedForDoc = savedNotes.filter((note) => note.docId === docId);
  const heading = current ? `${current.docTitle}${current.topic ? `: ${current.topic}` : ''}` : '';

  async function generate() {
    setGenerating(true);
    setProblem('');
    try {
      const data = await apiRequest('/api/ai/notes', { method: 'POST', body: { docId, topic } });
      setCurrent({ notes: data.notes, docId, docTitle: selectedDoc.title, topic, savedId: null, sources: data.sources, matched: data.matched });
    } catch (requestError) {
      setProblem(requestError.message);
    } finally {
      setGenerating(false);
    }
  }

  async function save() {
    setSaving(true);
    try {
      const ref = await saveNote(user.uid, { docId: current.docId, docTitle: current.docTitle, topic: current.topic, notes: current.notes });
      setCurrent({ ...current, savedId: ref.id });
      await recordActivity(user.uid, { activity: 'notes', xp: 5 });
      notify('Notes saved.', 'success');
    } catch {
      notify('Could not save your notes. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(notesToMarkdown(current.notes, heading));
      notify('Notes copied to your clipboard.', 'success');
    } catch {
      notify('Could not copy. Use Download instead.', 'error');
    }
  }

  function download() {
    const blob = new Blob([notesToMarkdown(current.notes, heading)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${heading.replace(/[^\w]+/g, '-').toLowerCase()}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function removeSaved(note) {
    try {
      await deleteNote(user.uid, note.id);
      if (current?.savedId === note.id) setCurrent({ ...current, savedId: null });
    } catch {
      notify('Could not delete the note.', 'error');
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  return (
    <div>
      <PageHeader title="Notes" description="Turn a document or a single topic into organised study notes, written from your own material." />
      {error && <Alert type="error">{error}</Alert>}
      {documents.length === 0 ? (
        <NeedDocument feature="notes" />
      ) : (
        <>
          <section className="no-print rounded-xl border border-line bg-white p-5">
            <DocumentPicker selection={selection}>
              <div className="flex items-end">
                <Button onClick={generate} loading={generating} className="w-full">
                  Generate notes
                </Button>
              </div>
            </DocumentPicker>
            {!topic && <p className="mt-3 text-xs text-muted">For long documents, pick a topic to get more detailed notes.</p>}
          </section>

          {problem && (
            <Alert type="error" className="no-print mt-4">
              {problem}
            </Alert>
          )}

          {current && (
            <article className="print-area mt-6 rounded-xl border border-line bg-white p-5 sm:p-8">
              <div className="no-print mb-4 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={generate} loading={generating}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Regenerate
                </Button>
                <Button variant="secondary" onClick={copy}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy
                </Button>
                <Button variant="secondary" onClick={save} loading={saving} disabled={Boolean(current.savedId)}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {current.savedId ? 'Saved' : 'Save'}
                </Button>
                <Button variant="secondary" onClick={download}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </Button>
                <Button variant="secondary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Print
                </Button>
              </div>
              <h2 className="text-3xl font-semibold">{heading}</h2>
              {current.topic && !current.matched && (
                <Alert type="warning" className="no-print mt-3">
                  Few sections of your document matched this topic, so these notes may be thin. Check them against your material.
                </Alert>
              )}
              <p className="no-print mt-2 text-xs text-muted">
                {current.sources.length > 0
                  ? `Written by AI from ${current.sources.length} sections of your document. `
                  : 'Written by AI from your document. '}
                Check important facts against your own material.
              </p>
              <NotesView notes={current.notes} />
            </article>
          )}

          {savedForDoc.length > 0 && (
            <section className="no-print mt-8">
              <h2 className="mb-3 text-2xl font-semibold">Saved notes</h2>
              <ul className="divide-y divide-line rounded-xl border border-line bg-white">
                {savedForDoc.map((note) => (
                  <li key={note.id} className="flex items-center gap-3 p-4">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium">{note.topic || 'Whole document'}</p>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setCurrent({
                          notes: { summary: note.summary, detailed: note.detailed, quickRevision: note.quickRevision, importantQuestions: note.importantQuestions },
                          docId: note.docId,
                          docTitle: note.docTitle,
                          topic: note.topic,
                          savedId: note.id,
                          sources: [],
                          matched: true,
                        })
                      }
                    >
                      Open
                    </Button>
                    <Button variant="ghost" onClick={() => removeSaved(note)} aria-label="Delete saved note">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
