import { useState } from 'react';
import { Link } from 'react-router-dom';
import FlashcardDeck from '../components/FlashcardDeck';
import TestSession from '../components/TestSession';
import Alert from '../components/ui/Alert';
import { buttonClasses } from '../components/ui/Button';
import Logo from '../components/ui/Logo';
import { DEMO_CARDS, DEMO_NOTES, DEMO_QUESTIONS, DEMO_SUBJECT, DEMO_TOPICS } from '../demo/demoData';
import { notesToMarkdown } from '../lib/notesFormat';
import Markdown from '../components/Markdown';

const TABS = [
  { id: 'notes', label: 'Notes' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'flashcards', label: 'Flashcards' },
];

// A public walkthrough with clearly labelled sample content. Nothing is saved and no AI is called.
export default function Demo() {
  const [tab, setTab] = useState('notes');
  const [quizKey, setQuizKey] = useState(0);
  const [cards, setCards] = useState(DEMO_CARDS);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <Link to="/" aria-label="LearnMate AI home">
          <Logo />
        </Link>
        <Link to="/signup" className={buttonClasses('primary')}>
          Create a free account
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20">
        <Alert type="info">
          <p className="font-semibold">Demo mode: sample data</p>
          <p className="mt-0.5">
            This is a pre-written sample for {DEMO_SUBJECT} ({DEMO_TOPICS.join(', ')}). Nothing here is saved, and no AI is used. With your own PDF, LearnMate creates all of this from your material.
          </p>
        </Alert>

        <div className="mt-6 flex gap-1 border-b border-line" role="tablist" aria-label="Demo sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${
                tab === item.id ? 'border-chalk-700 text-chalk-800' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-6" role="tabpanel">
          {tab === 'notes' && (
            <article className="rounded-xl border border-line bg-white p-5 sm:p-8">
              <Markdown>{notesToMarkdown(DEMO_NOTES, `${DEMO_SUBJECT}: ${DEMO_NOTES.topic}`)}</Markdown>
            </article>
          )}

          {tab === 'quiz' && (
            <TestSession
              key={quizKey}
              kind="quiz"
              questions={DEMO_QUESTIONS}
              meta={null}
              persist={false}
              onExit={() => setQuizKey(quizKey + 1)}
              retryLabel="Try the quiz again"
            />
          )}

          {tab === 'flashcards' && (
            <FlashcardDeck
              cards={cards}
              onStatus={(card, status) => setCards((current) => current.map((item) => (item.id === card.id ? { ...item, status } : item)))}
            />
          )}
        </div>
      </main>
    </div>
  );
}
