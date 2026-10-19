import { Link } from 'react-router-dom';
import { CalendarDays, ClipboardCheck, FileText, Layers, ListChecks, MessageSquare, Target, Timer, Upload } from 'lucide-react';
import Logo from '../components/ui/Logo';
import { buttonClasses } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: FileText, title: 'Notes from your PDFs', text: 'Summaries, definitions, formulas, quick revision and likely exam questions.' },
  { icon: MessageSquare, title: 'Ask LearnMate', text: 'Questions answered from the sections of your document that match, with the section numbers shown.' },
  { icon: ListChecks, title: 'Quizzes', text: 'Multiple-choice practice by topic and difficulty, with explanations after you submit.' },
  { icon: Layers, title: 'Flashcards', text: 'Flip, shuffle, and mark cards as difficult or mastered.' },
  { icon: CalendarDays, title: 'Study planner', text: 'A day-by-day plan that fits your hours and shifts time toward weak topics.' },
  { icon: Timer, title: 'Exam mode', text: 'A countdown, mock tests, a final revision day, and a readiness estimate.' },
  { icon: ClipboardCheck, title: 'Mock tests', text: 'Timed papers mixing MCQs and written answers, marked against model answers.' },
  { icon: Target, title: 'Weak-topic tracking', text: 'See which topics need work and jump straight to notes, flashcards or a targeted quiz.' },
];

const STEPS = [
  { title: 'Upload your PDF', text: 'Add a syllabus, chapter or notes. The text is read in your browser.' },
  { title: 'LearnMate finds the topics', text: 'Your material is split into sections and its main topics are listed.' },
  { title: 'Study your way', text: 'Generate notes, ask questions, take quizzes, and revise with flashcards.' },
  { title: 'Follow a plan that adapts', text: 'Quiz results show weak topics, and your plan gives them more time.' },
];

const PRINCIPLES = [
  { title: 'Grounded in your material', text: 'Answers and questions come from the sections of your own document, not from the open internet.' },
  { title: 'Honest about its limits', text: 'When nothing in your document matches a question, LearnMate says so instead of pretending.' },
  { title: 'Personal, not generic', text: 'Your quiz scores decide which topics are called weak and how your plan is arranged.' },
  { title: 'Your PDF stays with you', text: 'The PDF file is read in your browser and is never uploaded. Only its text sections are stored in your account.' },
];

const FACTS = [
  { value: '8', label: 'study tools in one place' },
  { value: '400', label: 'pages supported per PDF' },
  { value: '3', label: 'difficulty levels for quizzes and mock tests' },
  { value: '0', label: 'PDF files uploaded to our servers' },
];

// Add real student feedback here after a pilot. The section stays hidden while this list is empty,
// so the page never shows invented testimonials.
const TESTIMONIALS = [];

const FAQ = [
  { q: 'How is this different from asking a general chatbot?', a: 'LearnMate works from your own document, shows which sections an answer used, and keeps track of your quiz results to plan your revision. A general chatbot does not know your syllabus or your weak topics.' },
  { q: 'What if the AI gets something wrong?', a: 'AI can make mistakes. Notes and answers are labelled as AI-written, show where they came from, and should be checked against your textbook for anything important.' },
  { q: 'Which files can I upload?', a: 'PDFs with selectable text, up to 20 MB and 400 pages. Scanned image-only PDFs are not supported yet.' },
  { q: 'Is my data private?', a: 'Each account can only read its own data, enforced by database security rules. AI requests are made by our server, so no AI key is ever exposed in your browser.' },
  { q: 'Can I try it without signing up?', a: 'Yes. The demo uses clearly labelled sample content for Engineering Chemistry.' },
];

export default function Landing() {
  const { user } = useAuth();
  const startLink = user ? '/dashboard' : '/signup';

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <nav className="flex items-center gap-2" aria-label="Account">
          {user ? (
            <Link to="/dashboard" className={buttonClasses('primary')}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className={buttonClasses('ghost')}>
                Log in
              </Link>
              <Link to="/signup" className={buttonClasses('primary')}>
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <h1 className="text-5xl font-semibold leading-[1.08] sm:text-6xl">Turn your study material into your personal AI tutor.</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Upload your syllabus or notes. LearnMate builds notes, quizzes, flashcards and a study plan from your own material, then shows you which topics need more revision.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={startLink} className={buttonClasses('primary', 'px-6 py-3')}>
                {user ? 'Open dashboard' : 'Get started'}
              </Link>
              <Link to="/demo" className={buttonClasses('secondary', 'px-6 py-3')}>
                Try the demo
              </Link>
            </div>
          </div>

          <figure className="rounded-xl border border-line bg-white p-5" aria-label="Sample question">
            <p className="text-xs font-semibold text-muted">Sample question from the demo</p>
            <p className="mt-2 font-display text-xl font-semibold leading-snug">Which salts are responsible for temporary hardness of water?</p>
            <ul className="mt-4 space-y-2 text-sm">
              {['Bicarbonates of calcium and magnesium', 'Chlorides of calcium and magnesium', 'Sulphates of calcium and magnesium'].map((option, i) => (
                <li key={option} className={`rounded-lg border p-2.5 ${i === 0 ? 'border-chalk-600 bg-chalk-50' : 'border-line'}`}>
                  {option}
                </li>
              ))}
            </ul>
            <figcaption className="mt-3 text-xs text-muted">Engineering Chemistry, Water Treatment</figcaption>
          </figure>
        </section>

        <section className="border-y border-line bg-white py-16" aria-labelledby="features-heading">
          <div className="mx-auto max-w-5xl px-4">
            <h2 id="features-heading" className="text-4xl font-semibold">Everything you need to prepare</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Icon className="h-6 w-6 text-chalk-600" aria-hidden="true" />
                  <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16" aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-4xl font-semibold">How it works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4 lg:block">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chalk-700 font-semibold text-white">{i + 1}</span>
                <div className="lg:mt-3">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-chalk-800 py-16 text-white" aria-labelledby="why-heading">
          <div className="mx-auto max-w-5xl px-4">
            <h2 id="why-heading" className="text-4xl font-semibold">Why LearnMate</h2>
            <ul className="mt-8 grid gap-8 sm:grid-cols-2">
              {PRINCIPLES.map((item) => (
                <li key={item.title}>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-chalk-100">{item.text}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-white/20 pt-8 lg:grid-cols-4">
              {FACTS.map((fact) => (
                <div key={fact.label}>
                  <dd className="font-display text-4xl font-semibold text-marigold-400">{fact.value}</dd>
                  <dt className="mt-1 text-sm text-chalk-100">{fact.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {TESTIMONIALS.length > 0 && (
          <section className="mx-auto max-w-5xl px-4 py-16" aria-labelledby="voices-heading">
            <h2 id="voices-heading" className="text-4xl font-semibold">What students say</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2">
              {TESTIMONIALS.map((item) => (
                <li key={item.name}>
                  <blockquote className="rounded-xl border border-line bg-white p-5 text-sm">{item.quote}</blockquote>
                  <p className="mt-2 text-sm font-semibold">{item.name}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mx-auto max-w-3xl px-4 py-16" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-4xl font-semibold">Questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="cursor-pointer font-semibold">{item.q}</summary>
                <p className="mt-2 text-sm text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-20 text-center">
          <Upload className="mx-auto h-8 w-8 text-chalk-600" aria-hidden="true" />
          <h2 className="mt-3 text-4xl font-semibold">Start with one chapter</h2>
          <Link to={startLink} className={buttonClasses('primary', 'mt-6 px-6 py-3')}>
            {user ? 'Open dashboard' : 'Create a free account'}
          </Link>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted">
          <Logo />
          <p>Turn your study material into your personal AI tutor.</p>
        </div>
      </footer>
    </div>
  );
}
