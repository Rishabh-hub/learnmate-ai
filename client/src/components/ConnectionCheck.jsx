import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import Button from './ui/Button';
import { apiRequest } from '../lib/api';

const CHECKS = [
  {
    key: 'server',
    label: 'Server',
    run: () => apiRequest('/api/health', { authenticated: false }).then(() => 'Server is running.'),
  },
  {
    key: 'ai',
    label: 'Login and AI',
    run: () => apiRequest('/api/ai/ping').then((data) => data.ai?.message ?? 'The AI replied.'),
  },
];

// Lets you confirm that the browser, the server, Firebase login and Gemini all work together.
export default function ConnectionCheck() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState({});

  async function runChecks() {
    setRunning(true);
    setResults({});

    for (const { key, run } of CHECKS) {
      try {
        const message = await run();
        setResults((current) => ({ ...current, [key]: { ok: true, message } }));
      } catch (error) {
        setResults((current) => ({ ...current, [key]: { ok: false, message: error.message } }));
      }
    }

    setRunning(false);
  }

  return (
    <section className="mt-8 rounded-xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Connection check</h2>
          <p className="mt-1 text-sm text-muted">Confirms the server, your login, and the AI service work together.</p>
        </div>
        <Button variant="secondary" onClick={runChecks} loading={running}>
          Run check
        </Button>
      </div>

      <ul className="mt-4 space-y-2" aria-live="polite">
        {CHECKS.map(({ key, label }) => {
          const result = results[key];
          if (!result) return null;
          const Icon = result.ok ? CheckCircle2 : XCircle;
          return (
            <li key={key} className="flex items-start gap-3 text-sm">
              <Icon
                className={`mt-0.5 h-5 w-5 shrink-0 ${result.ok ? 'text-chalk-700' : 'text-danger'}`}
                aria-hidden="true"
              />
              <p>
                <span className="font-semibold">{label}:</span> {result.message}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
