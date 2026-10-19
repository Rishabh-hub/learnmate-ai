import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Flag, Shuffle, Trophy } from 'lucide-react';
import Button from './ui/Button';
import ProgressBar from './ui/ProgressBar';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'difficult', label: 'Difficult' },
  { value: 'mastered', label: 'Mastered' },
];

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// cards: [{ id, front, back, topic, status }]. onStatus(card, 'difficult' | 'mastered') saves progress.
export default function FlashcardDeck({ cards, onStatus }) {
  const [order, setOrder] = useState([]);
  const [filter, setFilter] = useState('all');
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visible = useMemo(() => {
    const byId = new Map(cards.map((card) => [card.id, card]));
    const known = order.filter((id) => byId.has(id));
    const fresh = cards.map((card) => card.id).filter((id) => !known.includes(id));
    return [...known, ...fresh].map((id) => byId.get(id)).filter((card) => filter === 'all' || card.status === filter);
  }, [cards, order, filter]);

  const mastered = cards.filter((card) => card.status === 'mastered').length;
  const current = visible[Math.min(position, visible.length - 1)];

  const move = (step) => {
    setFlipped(false);
    setPosition((value) => Math.min(Math.max(value + step, 0), visible.length - 1));
  };

  const handleKeys = (event) => {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  };

  return (
    <div className="mx-auto max-w-2xl" onKeyDown={handleKeys}>
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span className="flex items-center gap-1.5">
          <Trophy className="h-4 w-4 text-marigold-500" aria-hidden="true" />
          {mastered} of {cards.length} mastered
        </span>
        <div className="flex gap-1" role="group" aria-label="Filter cards">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => {
                setFilter(item.value);
                setPosition(0);
                setFlipped(false);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                filter === item.value ? 'bg-chalk-700 text-white' : 'hover:bg-chalk-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <ProgressBar value={cards.length ? (mastered / cards.length) * 100 : 0} label="Cards mastered" />

      {!current ? (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
          No cards in this filter yet.
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setFlipped(!flipped)}
            aria-label={flipped ? 'Showing answer. Press to show question.' : 'Showing question. Press to show answer.'}
            className="flip-card mt-6 block h-72 w-full text-left"
          >
            <div className={`flip-inner relative h-full w-full ${flipped ? 'flipped' : ''}`}>
              <div className="flip-face absolute inset-0 flex flex-col overflow-auto rounded-xl border border-line bg-white p-6">
                <p className="text-xs font-semibold text-muted">
                  {current.topic} · Question
                </p>
                <p className="my-auto text-center font-display text-2xl font-semibold leading-snug">{current.front}</p>
                <p className="text-center text-xs text-muted">Press to flip</p>
              </div>
              <div className="flip-face flip-back absolute inset-0 flex flex-col overflow-auto rounded-xl border border-chalk-600 bg-chalk-50 p-6">
                <p className="text-xs font-semibold text-chalk-700">Answer</p>
                <p className="my-auto text-center text-lg leading-relaxed">{current.back}</p>
              </div>
            </div>
          </button>

          <p className="mt-3 text-center text-sm text-muted">
            Card {Math.min(position, visible.length - 1) + 1} of {visible.length}
            {current.status !== 'new' && ` · marked ${current.status}`}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button variant="secondary" onClick={() => move(-1)} disabled={position === 0} aria-label="Previous card">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="secondary" onClick={() => move(1)} disabled={position >= visible.length - 1} aria-label="Next card">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setOrder(shuffled(cards.map((card) => card.id)));
                setPosition(0);
                setFlipped(false);
              }}
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Shuffle
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => onStatus(current, 'difficult')} disabled={current.status === 'difficult'}>
              <Flag className="h-4 w-4" aria-hidden="true" />
              Mark as difficult
            </Button>
            <Button onClick={() => onStatus(current, 'mastered')} disabled={current.status === 'mastered'}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Mark as mastered
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
