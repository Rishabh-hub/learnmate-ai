import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Trash2, UploadCloud, X } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Button, { buttonClasses } from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import TextField from '../components/ui/TextField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCollection } from '../hooks/useCollection';
import { apiRequest } from '../lib/api';
import { chunkPages, groupIntoParts } from '../lib/chunker';
import { extractPdfText, PdfError, validatePdfFile } from '../lib/pdf';
import {
  addSubject,
  createDocument,
  deleteDocument,
  markFailed,
  markReady,
  saveChunkParts,
  updateTopics,
} from '../services/documentService';
import { formatBytes } from '../utils/format';

const guessSubject = (fileName) => fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 80);

export default function Upload() {
  const { user } = useAuth();
  const { notify } = useToast();
  const { data: documents, loading, error } = useCollection('documents', { orderField: 'createdAt' });

  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [progress, setProgress] = useState(0);
  const [failure, setFailure] = useState('');
  const [readyDocId, setReadyDocId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function chooseFile(candidate) {
    setReadyDocId(null);
    setFailure('');
    if (!candidate) return;

    const problem = await validatePdfFile(candidate);
    if (problem) {
      setFile(null);
      setFileError(problem);
      return;
    }
    setFileError('');
    setFile(candidate);
    setSubject((current) => current || guessSubject(candidate.name));
  }

  function clearFile() {
    setFile(null);
    setFileError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  async function processFile() {
    if (subject.trim().length < 2) {
      setFileError('Enter the subject name (at least 2 characters).');
      return;
    }

    setBusy(true);
    setFailure('');
    setFileError('');
    setProgress(0);
    setStage('Processing your study material...');
    let docId = null;

    try {
      const { pages, pageCount, charCount } = await extractPdfText(file, (fraction) => setProgress(fraction * 0.5));
      const chunks = chunkPages(pages);
      if (chunks.length === 0) throw new PdfError('No readable text was found in this PDF.');

      docId = await createDocument(user.uid, {
        title: guessSubject(file.name) || subject.trim(),
        subject: subject.trim(),
        fileName: file.name,
        sizeBytes: file.size,
      });

      await saveChunkParts(user.uid, docId, groupIntoParts(chunks), (fraction) => setProgress(0.5 + fraction * 0.4));
      await markReady(user.uid, docId, { pageCount, charCount, chunkCount: chunks.length });
      await addSubject(user.uid, subject.trim());

      setStage('Finding the main topics...');
      setProgress(0.95);
      try {
        const data = await apiRequest('/api/ai/topics', { method: 'POST', body: { docId } });
        await updateTopics(user.uid, docId, data.topics);
      } catch (topicError) {
        console.warn('Topic detection failed:', topicError);
        notify('Your material is ready, but topics could not be detected yet. You can detect them from any study page.', 'info');
      }

      setProgress(1);
      setReadyDocId(docId);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (processError) {
      console.error('Upload failed:', processError);
      if (docId) await markFailed(user.uid, docId).catch(() => {});
      setFailure(
        processError instanceof PdfError
          ? processError.message
          : 'We could not process this PDF. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
      setStage('');
    }
  }

  async function removeDocument(item) {
    if (!window.confirm(`Delete "${item.title}" and the notes and flashcards made from it?`)) return;
    setDeletingId(item.id);
    try {
      await deleteDocument(user.uid, item.id);
      notify('Document deleted.', 'success');
    } catch {
      notify('Could not delete the document. Please try again.', 'error');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Upload study material"
        description="Add a PDF of your syllabus, textbook chapter or notes. The text is read in your browser and the PDF file itself is not uploaded."
      />

      <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
        {!file ? (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              chooseFile(event.dataTransfer.files[0]);
            }}
            className={`flex flex-col items-center rounded-lg border-2 border-dashed px-4 py-10 text-center ${
              dragging ? 'border-chalk-600 bg-chalk-50' : 'border-line'
            }`}
          >
            <UploadCloud className="h-9 w-9 text-chalk-600" aria-hidden="true" />
            <p className="mt-3 font-semibold">Drag a PDF here, or choose one</p>
            <p className="mt-1 text-sm text-muted">PDF only, up to 20 MB and 400 pages.</p>
            <input
              ref={inputRef}
              id="pdf-input"
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(event) => chooseFile(event.target.files[0])}
            />
            <Button variant="secondary" className="mt-4" onClick={() => inputRef.current?.click()}>
              Choose PDF
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3 rounded-lg border border-line p-3">
              <FileText className="h-8 w-8 shrink-0 text-chalk-600" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{file.name}</p>
                <p className="text-sm text-muted">{formatBytes(file.size)}</p>
              </div>
              {!busy && (
                <button type="button" onClick={clearFile} className="rounded-lg p-2 hover:bg-chalk-50" aria-label="Remove file">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <TextField
              className="mt-4"
              label="Subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              disabled={busy}
              hint="For example: Engineering Chemistry"
            />

            {busy ? (
              <div className="mt-5" aria-live="polite">
                <p className="mb-2 text-sm font-medium">{stage}</p>
                <ProgressBar value={progress * 100} label="Processing progress" />
              </div>
            ) : (
              <Button className="mt-5" onClick={processFile}>
                Process PDF
              </Button>
            )}
          </div>
        )}

        {fileError && (
          <Alert type="error" className="mt-4">
            {fileError}
          </Alert>
        )}
        {failure && (
          <Alert type="error" className="mt-4">
            {failure}
          </Alert>
        )}
      </section>

      {readyDocId && (
        <section className="mt-6 rounded-xl border border-chalk-600/40 bg-chalk-50 p-5" aria-live="polite">
          <p className="flex items-center gap-2 text-lg font-semibold">
            <CheckCircle2 className="h-6 w-6 text-chalk-700" aria-hidden="true" />
            Your material is ready.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={`/notes?docId=${readyDocId}`} className={buttonClasses('primary')}>
              Generate notes
            </Link>
            <Link to={`/chat?docId=${readyDocId}`} className={buttonClasses('secondary')}>
              Ask LearnMate
            </Link>
            <Link to={`/quiz?docId=${readyDocId}`} className={buttonClasses('secondary')}>
              Take a quiz
            </Link>
          </div>
        </section>
      )}

      <h2 className="mb-3 mt-10 text-2xl font-semibold">Your documents</h2>
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <p className="text-sm text-muted">Loading your documents...</p>
      ) : documents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
          Nothing uploaded yet. Your documents will be listed here.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white">
          {documents.map((item) => (
            <li key={item.id} className="flex items-center gap-3 p-4">
              <FileText className="h-6 w-6 shrink-0 text-chalk-600" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.title}</p>
                <p className="text-sm text-muted">
                  {item.subject} · {formatBytes(item.sizeBytes ?? 0)}
                  {item.status === 'ready' && ` · ${item.pageCount} pages · ${item.topics?.length ?? 0} topics`}
                  {item.status === 'processing' && ' · Processing'}
                  {item.status === 'failed' && ' · Failed, delete and upload again'}
                </p>
              </div>
              <Button variant="ghost" onClick={() => removeDocument(item)} loading={deletingId === item.id} aria-label={`Delete ${item.title}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
